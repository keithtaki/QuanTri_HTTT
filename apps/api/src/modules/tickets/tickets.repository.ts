import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/database/prisma.service';
import { Prisma } from '@prisma/client';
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
  constructor(private readonly db: PrismaService) {}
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
