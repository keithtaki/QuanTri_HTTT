import { BadRequestException, Injectable } from '@nestjs/common';
import { Actor } from '../auth/auth.types';
import { OrganizationService } from '../organization/organization.service';
import { SlaService } from '../sla/sla.service';
import { ReportsRepository } from './reports.repository';
import { ReportDto, ReportQueryDto } from './dto/reports.dto';
import { csv } from './domain/csv';
const percent = (n: number, d: number) => (d ? (n / d) * 100 : null);
const average = (values: number[]) =>
  values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
function group<T>(rows: T[], key: (row: T) => string) {
  const map = new Map<string, number>();
  for (const row of rows) {
    const name = key(row);
    map.set(name, (map.get(name) ?? 0) + 1);
  }
  return [...map].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
}
@Injectable()
export class ReportsService {
  constructor(
    private readonly repo: ReportsRepository,
    private readonly org: OrganizationService,
    private readonly sla: SlaService,
  ) {}
  async options(actor: Actor) {
    const [teams, departments, services] = await this.repo.options(
      await this.org.teamIds(actor.id),
    );
    return { teams, departments, services };
  }
  private async data(query: ReportQueryDto, actor: Actor) {
    const from = new Date(query.from),
      to = new Date(query.to);
    if (from > to || to.getTime() - from.getTime() > 366 * 86400000)
      throw new BadRequestException('Chọn khoảng ngày hợp lệ, tối đa 366 ngày.');
    const teams = await this.org.teamIds(actor.id);
    const result = await this.repo.datasets(
      {
        AND: [
          { teamId: { in: teams } },
          {
            teamId: query.teamId,
            serviceId: query.serviceId,
            priority: query.priority,
            type: query.type,
            ...(query.departmentId ? { requester: { departmentId: query.departmentId } } : {}),
          },
        ],
      },
      from,
      to,
    );
    if (result.some((rows) => rows.length > 10000))
      throw new BadRequestException(
        'Báo cáo vượt 10.000 ticket mỗi tập dữ liệu. Hãy thu hẹp phạm vi nhóm, dịch vụ hoặc kỳ báo cáo.',
      );
    return result;
  }
  async summary(query: ReportQueryDto, actor: Actor): Promise<ReportDto> {
    const [created, completed, backlog, responded] = await this.data(query, actor);
    const now = new Date();
    const ratings = completed.flatMap((t) =>
      t.feedback[0]?.cycle === t.reopenCount ? [t.feedback[0].rating] : [],
    );
    const slaMet = completed.filter(
      (t) =>
        t.firstResponseAt &&
        !this.sla.view(t, now).responseBreachedAt &&
        !this.sla.view(t, now).resolutionBreachedAt,
    ).length;
    const eligible = created.filter((t) => t.reopenCount > 0 || t.resolvedAt);
    const reopened = eligible.filter((t) => t.reopenCount > 0).length;
    return {
      asOf: now.toISOString(),
      created: created.length,
      incidents: created.filter((t) => t.type === 'INCIDENT').length,
      requests: created.filter((t) => t.type === 'SERVICE_REQUEST').length,
      completed: completed.length,
      backlog: backlog.length,
      averageResponseMinutes: average(
        responded.map((t) => (t.firstResponseAt!.getTime() - t.createdAt.getTime()) / 60000),
      ),
      responded: responded.length,
      unansweredCreated: created.filter((t) => !t.firstResponseAt).length,
      averageResolutionMinutes: average(completed.map((t) => t.resolutionElapsedMs / 60000)),
      averageCalendarMinutes: average(
        completed.map((t) => (t.resolvedAt!.getTime() - t.createdAt.getTime()) / 60000),
      ),
      slaMet,
      slaMetPercent: percent(slaMet, completed.length),
      ratings: ratings.length,
      averageRating: average(ratings),
      csatPercent: percent(ratings.filter((r) => r >= 4).length, ratings.length),
      ratingCoveragePercent: percent(ratings.length, completed.length),
      reopened,
      reopenEligible: eligible.length,
      reopenPercent: percent(reopened, eligible.length),
      services: group(created, (t) => t.service.name),
      teams: group(created, (t) => t.team.name),
      departments: group(created, (t) => t.requester.department?.name ?? 'Chưa có phòng ban'),
      priorities: group(created, (t) => t.priority),
      trend: group(created, (t) =>
        new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(t.createdAt),
      ).sort((a, b) => a.name.localeCompare(b.name)),
      causes: group(
        completed.filter((t) => t.type === 'INCIDENT'),
        (t) => t.rootCause?.name ?? 'Chưa xác định',
      ),
      workload: group(
        backlog,
        (t) =>
          (t.assignee ? t.assignee.name + ' (' + t.assigneeId?.slice(-6) + ')' : 'Chưa phân công') +
          ' · ' +
          t.team.name,
      ),
      backlogAge: group(backlog, (t) => {
        const days = (now.getTime() - t.createdAt.getTime()) / 86400000;
        return days < 1
          ? 'Dưới 1 ngày'
          : days < 7
            ? '1–6 ngày'
            : days < 30
              ? '7–29 ngày'
              : 'Từ 30 ngày';
      }),
    };
  }
  async export(query: ReportQueryDto, actor: Actor) {
    const [created] = await this.data(query, actor);
    return csv([
      [
        'Mã',
        'Tiêu đề',
        'Loại',
        'Trạng thái',
        'Ưu tiên',
        'Dịch vụ',
        'Nhóm',
        'Người phụ trách',
        'Ngày tạo (UTC)',
        'SLA phản hồi',
        'SLA xử lý',
      ],
      ...created.map((t) => {
        const s = this.sla.view(t);
        return [
          'IT-' + String(t.number).padStart(5, '0'),
          t.title,
          t.type,
          t.status,
          t.priority,
          t.service.name,
          t.team.name,
          t.assignee?.name ?? '',
          t.createdAt.toISOString(),
          s.responseStatus,
          s.resolutionStatus,
        ];
      }),
    ]);
  }
}
