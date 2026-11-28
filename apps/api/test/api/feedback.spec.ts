import { testContext } from '../helpers/context';
describe('Xác nhận, mở lại và CSAT', () => {
  let ctx: Awaited<ReturnType<typeof testContext>>,
    user: Awaited<ReturnType<typeof ctx.actor>>,
    tech: typeof user;
  let teamId: string, serviceId: string, ticketId: string;
  beforeAll(async () => {
    ctx = await testContext();
    user = await ctx.actor(['USER']);
    tech = await ctx.actor(['TECHNICIAN']);
    teamId = (
      await ctx.db.team.create({
        data: { name: crypto.randomUUID(), members: { create: { userId: tech.user.id } } },
      })
    ).id;
    serviceId = (await ctx.db.service.create({ data: { name: crypto.randomUUID(), teamId } })).id;
    ticketId = (
      await user.agent
        .post('/api/tickets')
        .set('X-CSRF-Token', user.csrf)
        .send({
          requestId: crypto.randomUUID(),
          title: 'Đánh giá dịch vụ',
          description: 'Mô tả yêu cầu để đánh giá dịch vụ.',
          serviceId,
          type: 'SERVICE_REQUEST',
          impact: 3,
          urgency: 3,
        })
    ).body.id as string;
  });
  afterAll(async () => {
    await ctx.db.ticket.deleteMany({ where: { teamId } });
    await ctx.db.service.delete({ where: { id: serviceId } });
    await ctx.db.team.delete({ where: { id: teamId } });
    await ctx.close();
  });
  const rate = (a: typeof user, version: number, rating = 4) =>
    a.agent
      .post('/api/tickets/' + ticketId + '/feedback')
      .set('X-CSRF-Token', a.csrf)
      .send({ version, rating, comment: 'Dịch vụ hỗ trợ tốt.' });
  const action = (a: typeof user, version: number, name: string) =>
    a.agent
      .post('/api/tickets/' + ticketId + '/actions')
      .set('X-CSRF-Token', a.csrf)
      .send({ version, action: name, note: 'Vấn đề vẫn còn sau khi kiểm tra.' });
  it('chỉ người gửi và sau xử lý được đánh giá; không nhận điểm ngoài 1–5', async () => {
    await rate(user, 0).expect(400);
    await rate(tech, 0).expect(403);
    await rate(user, 0, 6).expect(400);
    await ctx.db.ticket.update({
      where: { id: ticketId },
      data: {
        status: 'RESOLVED',
        resolvedAt: new Date(),
        assigneeId: tech.user.id,
        activeSince: null,
        resolutionElapsedMs: 600000,
        responseBreachedAt: new Date(Date.now() - 60000),
        resolution: 'Đã cung cấp dịch vụ.',
      },
    });
    await rate(user, 0).expect(201);
    await rate(user, 1, 5).expect(201);
    const list = await user.agent.get('/api/tickets/' + ticketId + '/feedback').expect(200);
    expect(list.body).toHaveLength(2);
    expect(list.body.filter((r: { current: boolean }) => r.current)).toHaveLength(1);
  });
  it('mở lại chỉ bởi người gửi; giữ ngân sách và vi phạm, đánh giá cũ thành lịch sử', async () => {
    await action(tech, 2, 'REOPEN').expect(403);
    await action(user, 2, 'REOPEN').expect(201);
    const row = await ctx.db.ticket.findUniqueOrThrow({ where: { id: ticketId } });
    expect(row).toMatchObject({
      status: 'IN_PROGRESS',
      reopenCount: 1,
      resolutionElapsedMs: 600000,
    });
    expect(row.activeSince).not.toBeNull();
    expect(row.responseBreachedAt).not.toBeNull();
    const list = await user.agent.get('/api/tickets/' + ticketId + '/feedback');
    expect(list.body.every((r: { current: boolean }) => !r.current)).toBe(true);
    await rate(user, 3).expect(400);
  });
  it('xác nhận đóng chỉ sau xử lý; ticket đóng không mở lại; đánh giá mới có chu kỳ riêng', async () => {
    await action(user, 3, 'CLOSE').expect(400);
    await tech.agent
      .post('/api/tickets/' + ticketId + '/actions')
      .set('X-CSRF-Token', tech.csrf)
      .send({ version: 3, action: 'RESOLVE', note: 'Đã kiểm tra và hoàn tất cung cấp dịch vụ.' })
      .expect(201);
    await action(tech, 4, 'CLOSE').expect(403);
    await action(user, 4, 'CLOSE').expect(201);
    await action(user, 5, 'REOPEN').expect(400);
    await rate(user, 5, 4).expect(201);
    const rows = await ctx.db.feedback.findMany({ where: { ticketId } });
    expect(rows.map((r) => r.cycle).sort()).toEqual([0, 0, 1]);
  });
});
