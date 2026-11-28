import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { Prisma, TicketStatus } from '@prisma/client';
import { Actor } from '../auth/auth.types';
import { OrganizationService } from '../organization/organization.service';
import { UsersService } from '../users/users.service';
import { CatalogService } from '../service-catalog/catalog.service';
import { TicketsRepository } from './tickets.repository';
import { TicketsService } from './tickets.service';
import { WorkflowDto } from './dto/workflow.dto';
import { ticketScope, canOperateTicket } from './policies/ticket-access.policy';
import { priorityFor } from './domain/priority';
import { SlaService } from '../sla/sla.service';
@Injectable()
export class TicketWorkflowService {
  constructor(
    private readonly repo: TicketsRepository,
    private readonly tickets: TicketsService,
    private readonly org: OrganizationService,
    private readonly users: UsersService,
    private readonly catalog: CatalogService,
    private readonly sla: SlaService,
  ) {}
  async options(id: string, teamId: string | undefined, actor: Actor) {
    const ticket = await this.tickets.get(id, actor);
    if (!ticket.canOperate) throw new ForbiddenException();
    const { teams } = await this.org.list();
    const allowed = teams.filter(
      (t) => t.active && (actor.roles.includes('MANAGER') || t.id === ticket.teamId),
    );
    const target = teamId ?? ticket.teamId;
    if (!allowed.some((t) => t.id === target)) throw new ForbiddenException();
    return {
      teams: allowed.map((t) => ({ id: t.id, name: t.name })),
      operators: (await this.users.operators(target)).map((u) => ({ id: u.id, name: u.name })),
    };
  }
  async act(id: string, dto: WorkflowDto, actor: Actor) {
    const teams = await this.org.teamIds(actor.id);
    const row = await this.repo.mutate(
      id,
      ticketScope(actor, teams),
      dto.version,
      actor,
      async (ticket) => {
        const operate = canOperateTicket(actor, teams, ticket),
          manager = actor.roles.includes('MANAGER') && operate;
        const requester = ticket.requesterId === actor.id;
        const decision = ['CLOSE', 'REOPEN'].includes(dto.action);
        if (decision && !requester)
          throw new ForbiddenException('Chỉ người gửi được xác nhận hoặc mở lại.');
        if (
          ['CLOSED', 'CANCELLED'].includes(ticket.status) ||
          (ticket.status === 'RESOLVED' && !decision)
        )
          throw new BadRequestException('Yêu cầu đã kết thúc xử lý.');
        if (
          !operate &&
          !decision &&
          !(requester && ticket.status === 'NEW' && dto.action === 'CANCEL')
        )
          throw new ForbiddenException('Bạn không có quyền thực hiện thao tác này.');
        const data: Prisma.TicketUncheckedUpdateInput = {};
        const note = dto.note?.trim() ?? '';
        const requireState = (...states: TicketStatus[]) => {
          if (!states.includes(ticket.status))
            throw new BadRequestException('Thao tác không phù hợp trạng thái hiện tại.');
        };
        const requireNote = () => {
          if (note.length < 10)
            throw new BadRequestException('Nhập lý do, câu hỏi hoặc kết quả ít nhất 10 ký tự.');
        };
        switch (dto.action) {
          case 'CLOSE':
            requireState('RESOLVED');
            data.status = 'CLOSED';
            data.closedAt = new Date();
            break;
          case 'REOPEN':
            requireState('RESOLVED');
            requireNote();
            data.status = 'IN_PROGRESS';
            data.reopenCount = { increment: 1 };
            data.resolvedAt = null;
            data.resolution = null;
            data.rootCauseId = null;
            break;
          case 'APPLY_SLA':
            if (!manager) throw new ForbiddenException('Chỉ quản lý IT được áp dụng lại SLA.');
            requireNote();
            Object.assign(
              data,
              await this.sla.snapshot(ticket.serviceId, ticket.priority, ticket.createdAt),
            );
            break;
          case 'ACCEPT':
            requireState('NEW');
            data.status = 'ACCEPTED';
            break;
          case 'CLASSIFY': {
            requireNote();
            if (!dto.type || !dto.impact || !dto.urgency || !dto.serviceId)
              throw new BadRequestException('Chọn đầy đủ loại, dịch vụ, ảnh hưởng và khẩn cấp.');
            const service = await this.catalog.service(dto.serviceId);
            if (!service) throw new BadRequestException('Dịch vụ không hoạt động.');
            data.type = dto.type;
            data.serviceId = dto.serviceId;
            data.impact = dto.impact;
            data.urgency = dto.urgency;
            data.priority = priorityFor(dto.impact, dto.urgency);
            break;
          }
          case 'ASSIGN': {
            requireState('ACCEPTED', 'ASSIGNED', 'IN_PROGRESS', 'WAITING_USER');
            requireNote();
            const teamId = dto.teamId ?? ticket.teamId;
            if (
              !manager &&
              (teamId !== ticket.teamId ||
                dto.assigneeId !== actor.id ||
                (ticket.assigneeId && ticket.assigneeId !== actor.id))
            )
              throw new ForbiddenException(
                'Kỹ thuật viên chỉ được tự nhận việc chưa có người phụ trách trong nhóm.',
              );
            if (!(await this.org.activeTeam(teamId)))
              throw new BadRequestException('Nhóm không hoạt động.');
            const candidates = await this.users.operators(teamId);
            if (!candidates.some((u) => u.id === dto.assigneeId))
              throw new BadRequestException(
                'Người phụ trách phải đang hoạt động và thuộc nhóm IT.',
              );
            data.teamId = teamId;
            data.assigneeId = dto.assigneeId;
            if (ticket.status === 'ACCEPTED') data.status = 'ASSIGNED';
            break;
          }
          case 'START':
            requireState('ASSIGNED', 'WAITING_USER');
            if (!ticket.assigneeId) throw new BadRequestException('Chưa có người phụ trách.');
            if (ticket.status === 'WAITING_USER') requireNote();
            data.status = 'IN_PROGRESS';
            break;
          case 'WAIT':
            requireState('IN_PROGRESS');
            requireNote();
            data.status = 'WAITING_USER';
            break;
          case 'RESOLVE':
            requireState('IN_PROGRESS');
            requireNote();
            if (
              ticket.type === 'INCIDENT' &&
              (!dto.rootCauseId || !(await this.catalog.rootCause(dto.rootCauseId)))
            )
              throw new BadRequestException('Sự cố phải có nguyên nhân hợp lệ trước khi hoàn tất.');
            data.status = 'RESOLVED';
            data.resolution = note;
            data.rootCauseId = ticket.type === 'INCIDENT' ? dto.rootCauseId : null;
            data.resolvedAt = new Date();
            break;
          case 'CANCEL':
            requireNote();
            if (
              !manager &&
              !(requester && ticket.status === 'NEW') &&
              !(operate && ticket.status === 'ACCEPTED')
            )
              throw new ForbiddenException('Trạng thái này cần quản lý IT cho phép hủy.');
            data.status = 'CANCELLED';
            break;
        }
        if (
          ['WAIT', 'RESOLVE'].includes(dto.action) &&
          actor.id !== ticket.requesterId &&
          !ticket.firstResponseAt
        )
          data.firstResponseAt = new Date();
        data.events = {
          create: {
            actorId: actor.id,
            actorName: actor.name,
            action: dto.action,
            detail: JSON.stringify({
              from: {
                status: ticket.status,
                slaSnapshot: ticket.slaSnapshot,
                teamId: ticket.teamId,
                assigneeId: ticket.assigneeId,
                type: ticket.type,
                serviceId: ticket.serviceId,
                impact: ticket.impact,
                urgency: ticket.urgency,
                priority: ticket.priority,
              },
              to: data,
              note,
            }),
            internal: false,
          },
        };
        return data;
      },
    );
    // A transfer may remove the actor's access; return only acknowledgement.
    return { id: row.id, version: row.version };
  }
}
