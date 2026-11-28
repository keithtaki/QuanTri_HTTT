import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '@/database/prisma.service';
const include = {
  service: { select: { name: true } },
  team: { select: { name: true } },
  requester: { select: { department: { select: { name: true } } } },
  assignee: { select: { name: true } },
  rootCause: { select: { name: true } },
  feedback: { orderBy: [{ cycle: 'desc' as const }, { revision: 'desc' as const }], take: 1 },
} satisfies Prisma.TicketInclude;
@Injectable()
export class ReportsRepository {
  constructor(private readonly db: PrismaService) {}
  datasets(scope: Prisma.TicketWhereInput, from: Date, to: Date) {
    const range = { gte: from, lte: to };
    return this.db.$transaction(
      [
        this.db.ticket.findMany({
          where: { AND: [scope, { createdAt: range }] },
          include,
          take: 10001,
          orderBy: { createdAt: 'asc' },
        }),
        this.db.ticket.findMany({
          where: { AND: [scope, { status: { in: ['RESOLVED', 'CLOSED'] }, resolvedAt: range }] },
          include,
          take: 10001,
        }),
        this.db.ticket.findMany({
          where: { AND: [scope, { status: { notIn: ['RESOLVED', 'CLOSED', 'CANCELLED'] } }] },
          include,
          take: 10001,
        }),
        this.db.ticket.findMany({
          where: { AND: [scope, { firstResponseAt: range, status: { not: 'CANCELLED' } }] },
          include,
          take: 10001,
        }),
      ],
      { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
    );
  }
  options(teamIds: string[]) {
    return this.db.$transaction([
      this.db.team.findMany({ where: { id: { in: teamIds } }, select: { id: true, name: true } }),
      this.db.department.findMany({ select: { id: true, name: true } }),
      this.db.service.findMany({
        where: { teamId: { in: teamIds } },
        select: { id: true, name: true },
      }),
    ]);
  }
}
