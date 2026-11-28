import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { createHash } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { CatalogService } from '../service-catalog/catalog.service';
import { OrganizationService } from '../organization/organization.service';
import { Actor } from '../auth/auth.types';
import { CreateTicketDto, TicketDto, TicketQueryDto } from './dto/tickets.dto';
import { TicketsRepository, TicketRecord } from './tickets.repository';
import { ticketScope, canOperateTicket } from './policies/ticket-access.policy';
import { priorityFor } from './domain/priority';
import { SlaService } from '../sla/sla.service';
@Injectable()
export class TicketsService {
  constructor(
    private readonly repo: TicketsRepository,
    private readonly catalog: CatalogService,
    private readonly org: OrganizationService,
    private readonly sla: SlaService,
  ) {}
  async withFeedback(
    id: string,
    version: number,
    actor: Actor,
    save: (tx: Prisma.TransactionClient, cycle: number) => Promise<void>,
  ) {
    const teams = await this.org.teamIds(actor.id);
    await this.repo.mutate(id, ticketScope(actor, teams), version, actor, async (row, tx) => {
      if (row.requesterId !== actor.id)
        throw new ForbiddenException('Chỉ người gửi được đánh giá.');
      if (!['RESOLVED', 'CLOSED'].includes(row.status))
        throw new BadRequestException('Chỉ đánh giá sau khi IT hoàn tất xử lý.');
      await save(tx, row.reopenCount);
      return {
        events: {
          create: {
            actorId: actor.id,
            actorName: actor.name,
            action: 'FEEDBACK',
            detail: 'Người gửi đã lưu phiên bản đánh giá mới.',
          },
        },
      };
    });
    return { ok: true };
  }
  async create(dto: CreateTicketDto, actor: Actor) {
    const { requestId, ...content } = dto;
    const fingerprint = createHash('sha256')
      .update(
        JSON.stringify([
          content.title,
          content.description,
          content.serviceId,
          content.type,
          content.impact,
          content.urgency,
        ]),
      )
      .digest('hex');
    const existing = await this.repo.existing(actor.id, requestId);
    if (existing) {
      if (existing.fingerprint !== fingerprint)
        throw new ConflictException('Mã gửi yêu cầu đã được dùng cho nội dung khác.');
      return this.present(existing, actor, await this.org.teamIds(actor.id));
    }
    const service = await this.catalog.service(dto.serviceId);
    if (!service) throw new BadRequestException('Dịch vụ không tồn tại hoặc đã ngừng hoạt động.');
    const priority = priorityFor(dto.impact, dto.urgency);
    const createdAt = new Date();
    const snapshot = await this.sla.snapshot(dto.serviceId, priority, createdAt);
    try {
      const row = await this.repo.create({
        ...content,
        requestId,
        fingerprint,
        requesterId: actor.id,
        teamId: service.teamId,
        priority,
        ...snapshot,
        createdAt,
        activeSince: createdAt,
        events: {
          create: {
            actorId: actor.id,
            actorName: actor.name,
            action: 'CREATED',
            detail: 'Đã gửi yêu cầu hỗ trợ.',
          },
        },
      });
      return this.present(row, actor, await this.org.teamIds(actor.id));
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        const retry = await this.repo.existing(actor.id, requestId);
        if (retry && retry.fingerprint === fingerprint)
          return this.present(retry, actor, await this.org.teamIds(actor.id));
      }
      throw error;
    }
  }
  async get(id: string, actor: Actor) {
    const teams = await this.org.teamIds(actor.id);
    const row = await this.repo.find(id, ticketScope(actor, teams));
    if (!row) throw new NotFoundException('Không tìm thấy yêu cầu trong phạm vi truy cập của bạn.');
    return this.present(row, actor, teams);
  }
  async list(query: TicketQueryDto, actor: Actor) {
    if (query.from && query.to && new Date(query.from) > new Date(query.to))
      throw new BadRequestException('Ngày bắt đầu phải trước ngày kết thúc.');
    const teams = await this.org.teamIds(actor.id);
    const scope = ticketScope(actor, teams);
    const filters: Prisma.TicketWhereInput = {
      status: query.status,
      priority: query.priority,
      type: query.type,
      serviceId: query.serviceId,
      ...(query.assignment === 'me'
        ? { assigneeId: actor.id }
        : query.assignment === 'unassigned'
          ? { assigneeId: null }
          : {}),
      ...(query.from || query.to
        ? {
            createdAt: {
              gte: query.from ? new Date(query.from) : undefined,
              lte: query.to ? new Date(query.to) : undefined,
            },
          }
        : {}),
    };
    if (query.search) {
      const number = Number(query.search.replace(/^IT-/i, ''));
      filters.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        ...(Number.isInteger(number) && number > 0 && number <= 2147483647 ? [{ number }] : []),
      ];
    }
    const [rows, total] = await this.repo.list(
      { AND: [scope, filters, this.sla.filter(query.sla)] },
      (query.page - 1) * query.pageSize,
      query.pageSize,
    );
    return {
      items: rows.map((row) => this.present({ ...row, events: [] }, actor, teams)),
      total,
      page: query.page,
      pageSize: query.pageSize,
    };
  }
  present(row: TicketRecord, actor: Actor, teams: string[]): TicketDto {
    const canOperate = canOperateTicket(actor, teams, row);
    return {
      id: row.id,
      code: 'IT-' + String(row.number).padStart(5, '0'),
      title: row.title,
      description: row.description,
      type: row.type,
      status: row.status,
      priority: row.priority,
      impact: row.impact,
      urgency: row.urgency,
      serviceId: row.serviceId,
      serviceName: row.service.name,
      teamId: row.teamId,
      teamName: row.team.name,
      requesterId: row.requesterId,
      requesterName: row.requester.name,
      assigneeId: row.assigneeId,
      assigneeName: row.assignee?.name ?? null,
      version: row.version,
      reopenCount: row.reopenCount,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      responseTargetMinutes: row.responseTargetMinutes,
      resolutionTargetMinutes: row.resolutionTargetMinutes,
      resolution: row.resolution,
      rootCauseName: row.rootCause?.name ?? null,
      canOperate,
      sla: this.sla.view(row),
      events: row.events
        .filter((event) => !event.internal || canOperate)
        .map((e) => ({
          id: e.id,
          actorName: e.actorName,
          action: e.action,
          detail: e.detail,
          createdAt: e.createdAt.toISOString(),
        })),
    };
  }
}
