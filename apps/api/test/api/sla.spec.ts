import { testContext } from '../helpers/context';
import { clock, transition } from '../../src/modules/sla/domain/sla-clock';
describe('SLA: snapshot, đồng hồ và bằng chứng', () => {
  let ctx: Awaited<ReturnType<typeof testContext>>,
    user: Awaited<ReturnType<typeof ctx.actor>>,
    tech: typeof user,
    admin: typeof user,
    manager: typeof user;
  let teamId: string, serviceId: string, ticketId: string;
  beforeAll(async () => {
    ctx = await testContext();
    user = await ctx.actor(['USER']);
    tech = await ctx.actor(['TECHNICIAN']);
    admin = await ctx.actor(['ADMIN']);
    manager = await ctx.actor(['MANAGER']);
    teamId = (
      await ctx.db.team.create({
        data: {
          name: crypto.randomUUID(),
          members: { create: [{ userId: tech.user.id }, { userId: manager.user.id }] },
        },
      })
    ).id;
    serviceId = (await ctx.db.service.create({ data: { name: crypto.randomUUID(), teamId } })).id;
    ticketId = (
      await user.agent
        .post('/api/tickets')
        .set('X-CSRF-Token', user.csrf)
        .send({
          requestId: crypto.randomUUID(),
          title: 'Kiểm thử SLA',
          description: 'Kiểm tra đồng hồ SLA và chính sách.',
          serviceId,
          type: 'INCIDENT',
          impact: 1,
          urgency: 1,
        })
    ).body.id as string;
  });
  afterAll(async () => {
    await ctx.db.ticket.deleteMany({ where: { teamId } });
    await ctx.db.slaPolicy.deleteMany({ where: { serviceId } });
    await ctx.db.service.delete({ where: { id: serviceId } });
    await ctx.db.team.delete({ where: { id: teamId } });
    await ctx.close();
  });
  it('chính sách có phiên bản; ticket cũ không bị thay đổi', async () => {
    const body = {
      serviceId,
      priority: 'P1',
      responseMinutes: 30,
      resolutionMinutes: 300,
      warningPercent: 70,
      reason: 'Điều chỉnh mục tiêu cho dịch vụ.',
    };
    await user.agent
      .post('/api/sla/policies')
      .set('X-CSRF-Token', user.csrf)
      .send(body)
      .expect(403);
    await admin.agent
      .post('/api/sla/policies')
      .set('X-CSRF-Token', admin.csrf)
      .send(body)
      .expect(201);
    await admin.agent
      .post('/api/sla/policies')
      .set('X-CSRF-Token', admin.csrf)
      .send({ ...body, responseMinutes: 40 })
      .expect(201);
    const old = (await user.agent.get('/api/tickets/' + ticketId)).body;
    expect(old.responseTargetMinutes).toBe(15);
    const newer = await user.agent
      .post('/api/tickets')
      .set('X-CSRF-Token', user.csrf)
      .send({
        requestId: crypto.randomUUID(),
        title: 'Ticket chính sách mới',
        description: 'Phải dùng phiên bản chính sách mới.',
        serviceId,
        type: 'INCIDENT',
        impact: 1,
        urgency: 1,
      })
      .expect(201);
    expect(newer.body.responseTargetMinutes).toBe(40);
    expect(newer.body.sla.policy).toMatch(/v2$/);
  });
  it('ghi chú nội bộ và chính người gửi không đáp ứng phản hồi; IT công khai mới tính', async () => {
    const comment = (a: typeof user, version: number, internal: boolean) =>
      a.agent
        .post('/api/tickets/' + ticketId + '/comments')
        .set('X-CSRF-Token', a.csrf)
        .send({ version, internal, body: 'Thông tin phản hồi đầy đủ về vấn đề.' });
    await comment(tech, 0, true).expect(201);
    await comment(user, 1, false).expect(201);
    expect(
      (await ctx.db.ticket.findUniqueOrThrow({ where: { id: ticketId } })).firstResponseAt,
    ).toBeNull();
    await comment(tech, 2, false).expect(201);
    expect(
      (await ctx.db.ticket.findUniqueOrThrow({ where: { id: ticketId } })).firstResponseAt,
    ).not.toBeNull();
  });
  it('tạm dừng chỉ xử lý, tiếp tục giữ ngân sách và vi phạm kể cả mở lại', async () => {
    const row = await ctx.db.ticket.findUniqueOrThrow({ where: { id: ticketId } });
    const start = new Date('2026-01-01T00:00:00Z');
    const now = new Date(start.getTime() + 20 * 60000);
    const base = {
      ...row,
      createdAt: start,
      activeSince: start,
      firstResponseAt: null,
      responseDueAt: new Date(start.getTime() + 15 * 60000),
      responseBreachedAt: null,
      resolutionBreachedAt: null,
      resolutionElapsedMs: 0,
    };
    const waiting = transition(base, 'WAITING_USER', now);
    expect(waiting.data.resolutionElapsedMs).toBe(20 * 60000);
    expect(waiting.data.activeSince).toBeNull();
    expect(waiting.data.responseBreachedAt).toEqual(base.responseDueAt);
    const paused = {
      ...base,
      status: 'WAITING_USER' as const,
      activeSince: null,
      resolutionElapsedMs: 20 * 60000,
      responseBreachedAt: base.responseDueAt,
      resolutionDueAt: null,
    };
    const after = new Date(now.getTime() + 3600000);
    expect(clock(paused, after).resolutionElapsedMinutes).toBe(20);
    expect(clock(paused, after).responseElapsedMinutes).toBe(80);
    const reopened = transition({ ...paused, status: 'RESOLVED' }, 'IN_PROGRESS', after);
    expect(reopened.data.resolutionElapsedMs).toBe(20 * 60000);
    expect(reopened.data.activeSince).toEqual(after);
    expect(reopened.data.responseBreachedAt).toEqual(base.responseDueAt);
  });
  it('lọc quá hạn và áp dụng lại giữ dấu vi phạm cũ', async () => {
    const start = new Date(Date.now() - 60 * 60000);
    await ctx.db.ticket.update({
      where: { id: ticketId },
      data: {
        firstResponseAt: null,
        createdAt: start,
        responseDueAt: new Date(start.getTime() + 15 * 60000),
        responseWarnAt: new Date(start.getTime() + 12 * 60000),
        activeSince: start,
      },
    });
    const list = await manager.agent.get('/api/tickets').query({ sla: 'overdue' }).expect(200);
    expect(list.body.items.some((t: { id: string }) => t.id === ticketId)).toBe(true);
    await manager.agent
      .post('/api/tickets/' + ticketId + '/actions')
      .set('X-CSRF-Token', manager.csrf)
      .send({ version: 3, action: 'APPLY_SLA', note: 'Áp dụng lại theo chính sách mới.' })
      .expect(201);
    const row = await ctx.db.ticket.findUniqueOrThrow({ where: { id: ticketId } });
    expect(row.responseBreachedAt).not.toBeNull();
    expect(row.responseTargetMinutes).toBe(40);
  });
});
