import { BadRequestException, Injectable } from '@nestjs/common';
import { Priority, Ticket, TicketStatus, Prisma } from '@prisma/client';
import { CatalogService } from '../service-catalog/catalog.service';
import { SlaRepository } from './sla.repository';
import { SlaPolicyInputDto } from './dto/sla.dto';
import { clock, transition } from './domain/sla-clock';
const defaults: Record<Priority, { response: number; resolution: number }> = {
  P1: { response: 15, resolution: 240 },
  P2: { response: 60, resolution: 480 },
  P3: { response: 240, resolution: 1440 },
  P4: { response: 480, resolution: 2880 },
};
@Injectable()
export class SlaService {
  constructor(
    private readonly repo: SlaRepository,
    private readonly catalog: CatalogService,
  ) {}
  view(row: Ticket, now = new Date()) {
    return clock(row, now);
  }
  transition(row: Ticket, status: TicketStatus, now: Date, respond = false) {
    return transition(row, status, now, respond);
  }
  async snapshot(serviceId: string, priority: Priority, createdAt: Date) {
    const policy = await this.repo.select(serviceId, priority);
    const target = defaults[priority];
    const response = policy?.responseMinutes ?? target.response,
      resolution = policy?.resolutionMinutes ?? target.resolution,
      warning = policy?.warningPercent ?? 80;
    return {
      responseTargetMinutes: response,
      resolutionTargetMinutes: resolution,
      slaWarningPercent: warning,
      slaPolicyLabel: policy ? policy.id + ' v' + policy.version : 'Mặc định ' + priority + ' v1',
      slaSnapshot: {
        policyId: policy?.id ?? 'default',
        version: policy?.version ?? 1,
        serviceId,
        priority,
        responseMinutes: response,
        resolutionMinutes: resolution,
        warningPercent: warning,
        calendar: '24/7',
      } satisfies Prisma.InputJsonObject,
      responseDueAt: new Date(createdAt.getTime() + response * 60000),
      responseWarnAt: new Date(createdAt.getTime() + (response * 60000 * warning) / 100),
      resolutionDueAt: new Date(createdAt.getTime() + resolution * 60000),
      resolutionWarnAt: new Date(createdAt.getTime() + (resolution * 60000 * warning) / 100),
    };
  }
  async list() {
    return (await this.repo.list()).map((p) => ({
      ...p,
      serviceId: p.serviceId ?? undefined,
      createdAt: p.createdAt.toISOString(),
    }));
  }
  async save(dto: SlaPolicyInputDto, actorId: string) {
    if (dto.serviceId && !(await this.catalog.service(dto.serviceId)))
      throw new BadRequestException('Dịch vụ không hoạt động.');
    if (dto.resolutionMinutes < dto.responseMinutes)
      throw new BadRequestException('Mục tiêu xử lý phải bằng hoặc lớn hơn phản hồi.');
    return this.repo.save(dto, actorId);
  }
  filter(value: string | undefined, now = new Date()): Prisma.TicketWhereInput {
    const overdue: Prisma.TicketWhereInput = {
      OR: [
        { responseBreachedAt: { not: null } },
        { resolutionBreachedAt: { not: null } },
        { firstResponseAt: null, cancelledAt: null, closedAt: null, responseDueAt: { lt: now } },
        { activeSince: { not: null }, resolutionDueAt: { lt: now } },
      ],
    };
    if (value === 'overdue') return overdue;
    if (value === 'paused') return { status: 'WAITING_USER' };
    if (value === 'warning')
      return {
        AND: [
          { NOT: overdue },
          {
            OR: [
              {
                firstResponseAt: null,
                cancelledAt: null,
                closedAt: null,
                responseWarnAt: { lte: now },
              },
              { activeSince: { not: null }, resolutionWarnAt: { lte: now } },
            ],
          },
        ],
      };
    return {};
  }
}
