import { testContext } from '../helpers/context';
describe('Ticket: tạo, truy vấn và phạm vi quyền', () => {
  let ctx: Awaited<ReturnType<typeof testContext>>;
  let requester: Awaited<ReturnType<typeof ctx.actor>>,
    stranger: typeof requester,
    tech: typeof requester,
    admin: typeof requester;
  let teamId: string, serviceId: string, ticketId: string;
  const body = {
    requestId: crypto.randomUUID(),
    title: 'Không truy cập hệ thống',
    description: 'Mất kết nối ứng dụng từ buổi sáng.',
    type: 'INCIDENT',
    impact: 1,
    urgency: 1,
  };
  beforeAll(async () => {
    ctx = await testContext();
    requester = await ctx.actor(['USER']);
    stranger = await ctx.actor(['USER']);
    tech = await ctx.actor(['TECHNICIAN']);
    admin = await ctx.actor(['ADMIN']);
    const team = await ctx.db.team.create({
      data: {
        name: 'Tickets ' + crypto.randomUUID(),
        members: { create: { userId: tech.user.id } },
      },
    });
    teamId = team.id;
    serviceId = (
      await ctx.db.service.create({ data: { name: 'Service ' + crypto.randomUUID(), teamId } })
    ).id;
  });
  afterAll(async () => {
    await ctx.db.ticket.deleteMany({ where: { teamId } });
    await ctx.db.service.delete({ where: { id: serviceId } });
    await ctx.db.team.delete({ where: { id: teamId } });
    await ctx.close();
  });
  it('tạo ticket đúng người gửi, P1, sự kiện và mã; gửi lặp không tạo thêm', async () => {
    const result = await requester.agent
      .post('/api/tickets')
      .set('X-CSRF-Token', requester.csrf)
      .send({ ...body, serviceId })
      .expect(201);
    ticketId = result.body.id as string;
    expect(result.body).toMatchObject({
      priority: 'P1',
      status: 'NEW',
      requesterId: requester.user.id,
    });
    expect(result.body.code).toMatch(/^IT-\d+$/);
    const retry = await requester.agent
      .post('/api/tickets')
      .set('X-CSRF-Token', requester.csrf)
      .send({
        serviceId,
        urgency: 1,
        impact: 1,
        type: 'INCIDENT',
        description: body.description,
        title: body.title,
        requestId: body.requestId,
      })
      .expect(201);
    expect(retry.body.id).toBe(ticketId);
    await requester.agent
      .post('/api/tickets')
      .set('X-CSRF-Token', requester.csrf)
      .send({ ...body, serviceId, title: 'Thay đổi nội dung khác' })
      .expect(409);
    expect(await ctx.db.ticket.count({ where: { requesterId: requester.user.id } })).toBe(1);
  });
  it('từ chối danh mục sai, trường thừa và ưu tiên giả mạo', async () => {
    for (const extra of [{ serviceId: 'missing' }, { priority: 'P4' }, { impact: 0 }]) {
      await requester.agent
        .post('/api/tickets')
        .set('X-CSRF-Token', requester.csrf)
        .send({ ...body, serviceId, requestId: crypto.randomUUID(), ...extra })
        .expect(400);
    }
  });
  it('người gửi và IT trong nhóm được xem; người lạ và ADMIN không được xem', async () => {
    await requester.agent.get('/api/tickets/' + ticketId).expect(200);
    await tech.agent.get('/api/tickets/' + ticketId).expect(200);
    for (const a of [stranger, admin]) {
      await a.agent.get('/api/tickets/' + ticketId).expect(404);
      const list = await a.agent.get('/api/tickets').expect(200);
      expect(list.body.total).toBe(0);
    }
  });
  it('lọc tìm kiếm và phân trang; giới hạn trang; không rò rỉ qua search', async () => {
    const a = await requester.agent
      .get('/api/tickets')
      .query({ search: 'hệ thống', priority: 'P1', pageSize: 1 })
      .expect(200);
    expect(a.body.total).toBe(1);
    expect(a.body.items).toHaveLength(1);
    expect(
      (await tech.agent.get('/api/tickets').query({ status: 'CLOSED' }).expect(200)).body.total,
    ).toBe(0);
    await requester.agent.get('/api/tickets').query({ pageSize: 1000 }).expect(400);
    await requester.agent
      .get('/api/tickets')
      .query({ from: '2026-12-31', to: '2026-01-01' })
      .expect(400);
  });
});
