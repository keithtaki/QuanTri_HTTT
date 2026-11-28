import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { PrismaService } from '../../src/database/prisma.service';
import { buildApp } from '../../src/bootstrap';
import { TicketsRepository } from '../../src/modules/tickets/tickets.repository';
import { Actor } from '../../src/modules/auth/auth.types';

describe('Transaction ticket trên PostgreSQL thật', () => {
  let app: INestApplication, db: PrismaService, repo: TicketsRepository;
  let actor: Actor, teamId: string, serviceId: string, ticketId: string;
  beforeAll(async () => {
    ({ app } = await buildApp());
    await app.init();
    db = app.get(PrismaService);
    repo = app.get(TicketsRepository);
    const suffix = randomUUID();
    actor = await db.user.create({
      data: {
        email: suffix + '@transaction.test',
        name: 'Transaction fixture',
        passwordHash: 'disabled-test-fixture',
        active: false,
        roles: ['TECHNICIAN'],
      },
    });
    teamId = (await db.team.create({ data: { name: suffix } })).id;
    serviceId = (await db.service.create({ data: { name: suffix, teamId } })).id;
    ticketId = (
      await db.ticket.create({
        data: {
          requesterId: actor.id,
          teamId,
          serviceId,
          requestId: suffix,
          fingerprint: suffix,
          title: 'Transaction fixture',
          description: 'Transaction fixture',
          type: 'INCIDENT',
          impact: 2,
          urgency: 2,
          priority: 'P3',
          responseTargetMinutes: 240,
          resolutionTargetMinutes: 1440,
          activeSince: new Date(),
          responseDueAt: new Date(Date.now() + 14400000),
        },
      })
    ).id;
  });
  afterAll(async () => {
    await db.ticket.delete({ where: { id: ticketId } });
    await db.service.delete({ where: { id: serviceId } });
    await db.team.delete({ where: { id: teamId } });
    await db.user.delete({ where: { id: actor.id } });
    await app.close();
  });
  it('rollback phiên bản, thời gian và lịch sử nếu cập nhật sau CAS vi phạm khóa ngoại', async () => {
    const before = await db.ticket.findUniqueOrThrow({ where: { id: ticketId } });
    await expect(
      repo.mutate(ticketId, { teamId }, 0, actor, async (_row, tx) => {
        await tx.ticketEvent.create({
          data: {
            ticketId,
            actorId: actor.id,
            actorName: actor.name,
            action: 'TEST',
            detail: 'Must roll back',
          },
        });
        return { status: 'IN_PROGRESS', assigneeId: 'nonexistent-' + randomUUID() };
      }),
    ).rejects.toMatchObject({ code: 'P2003' });
    expect(await db.ticket.findUniqueOrThrow({ where: { id: ticketId } })).toEqual(before);
    expect(await db.ticketEvent.count({ where: { ticketId } })).toBe(0);
  });
  it('chỉ một cập nhật cùng phiên bản thành công; tác dụng phụ của bên thua bị rollback', async () => {
    let arrived = 0;
    let release!: () => void;
    const barrier = new Promise<void>((resolve) => {
      release = resolve;
    });
    const update = () =>
      repo.mutate(ticketId, { teamId }, 0, actor, async (_row, tx) => {
        await tx.ticketComment.create({
          data: {
            ticketId,
            actorId: actor.id,
            actorName: actor.name,
            body: 'Only one persists',
          },
        });
        if (++arrived === 2) release();
        await barrier;
        return { status: 'IN_PROGRESS' };
      });
    const result = await Promise.allSettled([update(), update()]);
    expect(result.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    expect(result.filter((r) => r.status === 'rejected')).toHaveLength(1);
    expect(await db.ticket.findUniqueOrThrow({ where: { id: ticketId } })).toMatchObject({
      version: 1,
      status: 'IN_PROGRESS',
    });
    expect(await db.ticketComment.count({ where: { ticketId } })).toBe(1);
  });
});
