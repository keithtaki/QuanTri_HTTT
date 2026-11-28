import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/database/prisma.service';
import { Prisma } from '@prisma/client';
import { SlaService } from '../sla/sla.service';
import { Actor } from '../auth/auth.types';
export const ticketInclude = {
  requester: { select: { name: true } },
  assignee: { select: { name: true } },
  team: { select: { name: true } },
  service: { select: { name: true } },
  rootCause: { select: { name: true } },
  events: { orderBy: { createdAt: 'asc' as const } },
} satisfies Prisma.TicketInclude;
export type TicketRecord = Prisma.TicketGetPayload<{ include: typeof ticketInclude }>;
@Injectable()
export class TicketsRepository {
  constructor(
    private readonly db: PrismaService,
    private readonly sla: SlaService,
  ) {}
  async conversation(ticketId: string, internal: boolean) {
    const where = { ticketId, ...(internal ? {} : { internal: false }) };
    const [comments, attachments] = await this.db.$transaction([
      this.db.ticketComment.findMany({ where, orderBy: { createdAt: 'asc' } }),
      this.db.attachment.findMany({ where, orderBy: { createdAt: 'asc' } }),
    ]);
    return { comments, attachments };
  }
  attachment(ticketId: string, id: string, internal: boolean) {
    return this.db.attachment.findFirst({
      where: { id, ticketId, ...(internal ? {} : { internal: false }) },
    });
  }
  mutate(
    id: string,
    scope: Prisma.TicketWhereInput,
    version: number,
    actor: Actor,
    build: (
      row: TicketRecord,
      tx: Prisma.TransactionClient,
    ) => Promise<Prisma.TicketUncheckedUpdateInput>,
  ) {
    return this.db.$transaction(async (tx) => {
      const row = await tx.ticket.findFirst({
        where: { AND: [{ id }, scope] },
        include: ticketInclude,
      });
      if (!row) throw new NotFoundException('Không tìm thấy yêu cầu trong phạm vi truy cập.');
      if (row.version !== version)
        throw new ConflictException('Yêu cầu vừa thay đổi. Vui lòng tải lại trước khi thao tác.');
      const data = await build(row, tx);
      const now = new Date();
      const status = typeof data.status === 'string' ? data.status : row.status;
      const timing = this.sla.transition(row, status, now, data.firstResponseAt instanceof Date);
      const update = { ...data, ...timing.data };
      if (data.slaSnapshot) {
        const target = Number(data.resolutionTargetMinutes),
          warning = Number(data.slaWarningPercent);
        const elapsed = Number(timing.data.resolutionElapsedMs);
        update.resolutionDueAt = timing.data.activeSince
          ? new Date(now.getTime() + target * 60000 - elapsed)
          : null;
        update.resolutionWarnAt = timing.data.activeSince
          ? new Date(now.getTime() + (target * 60000 * warning) / 100 - elapsed)
          : null;
      }
      const changed = await tx.ticket.updateMany({
        where: { id, version },
        data: { version: { increment: 1 } },
      });
      if (changed.count !== 1)
        throw new ConflictException('Có người vừa cập nhật yêu cầu. Vui lòng tải lại.');
      if (timing.events.length)
        await tx.ticketEvent.createMany({
          data: timing.events.map((detail) => ({
            ticketId: id,
            actorId: actor.id,
            actorName: actor.name,
            action: 'SLA',
            detail,
          })),
        });
      return tx.ticket.update({ where: { id }, data: update, include: ticketInclude });
    });
  }
  find(id: string, scope: Prisma.TicketWhereInput) {
    return this.db.ticket.findFirst({ where: { AND: [{ id }, scope] }, include: ticketInclude });
  }
  existing(requesterId: string, requestId: string) {
    return this.db.ticket.findUnique({
      where: { requesterId_requestId: { requesterId, requestId } },
      include: ticketInclude,
    });
  }
  create(data: Prisma.TicketUncheckedCreateInput) {
    return this.db.ticket.create({ data, include: ticketInclude });
  }
  list(where: Prisma.TicketWhereInput, skip: number, take: number) {
    return this.db.$transaction([
      this.db.ticket.findMany({
        where,
        include: { ...ticketInclude, events: false },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip,
        take,
      }),
      this.db.ticket.count({ where }),
    ]);
  }
}
