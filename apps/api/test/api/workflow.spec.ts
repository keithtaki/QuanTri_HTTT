import { testContext } from '../helpers/context';
describe('Workflow và cập nhật đồng thời', () => {
  let ctx: Awaited<ReturnType<typeof testContext>>,
    user: Awaited<ReturnType<typeof ctx.actor>>,
    tech: typeof user,
    manager: typeof user;
  let teamId: string, serviceId: string, ticketId: string, causeId: string;
  beforeAll(async () => {
    ctx = await testContext();
    user = await ctx.actor(['USER']);
    tech = await ctx.actor(['TECHNICIAN']);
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
    causeId = (await ctx.db.rootCause.create({ data: { name: crypto.randomUUID() } })).id;
    ticketId = (
      await user.agent
        .post('/api/tickets')
        .set('X-CSRF-Token', user.csrf)
        .send({
          requestId: crypto.randomUUID(),
          title: 'Sự cố quy trình',
          description: 'Mô tả sự cố kiểm tra quy trình.',
          serviceId,
          type: 'INCIDENT',
          impact: 2,
          urgency: 2,
        })
    ).body.id as string;
  });
  afterAll(async () => {
    await ctx.db.ticket.deleteMany({ where: { teamId } });
    await ctx.db.service.delete({ where: { id: serviceId } });
    await ctx.db.team.delete({ where: { id: teamId } });
    await ctx.db.rootCause.delete({ where: { id: causeId } });
    await ctx.close();
  });
  const act = (actor: typeof user, body: object) =>
    actor.agent
      .post('/api/tickets/' + ticketId + '/actions')
      .set('X-CSRF-Token', actor.csrf)
      .send(body);
  it('từ chối chuyển sai thứ tự và người gửi thay đổi nghiệp vụ', async () => {
    await act(tech, { action: 'START', version: 0 }).expect(400);
    await act(user, { action: 'ACCEPT', version: 0 }).expect(403);
  });
  it('hai người cùng tiếp nhận: đúng một thành công, một xung đột và một lịch sử', async () => {
    const results = await Promise.all([
      act(tech, { action: 'ACCEPT', version: 0 }),
      act(manager, { action: 'ACCEPT', version: 0 }),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
    expect(await ctx.db.ticketEvent.count({ where: { ticketId, action: 'ACCEPT' } })).toBe(1);
  });
  it('phân công bắt buộc operator trong nhóm; kỹ thuật viên không giao cho người khác', async () => {
    await act(manager, {
      action: 'ASSIGN',
      version: 1,
      teamId,
      assigneeId: user.user.id,
      note: 'Giao xử lý sự cố này',
    }).expect(400);
    await act(tech, {
      action: 'ASSIGN',
      version: 1,
      teamId,
      assigneeId: manager.user.id,
      note: 'Giao xử lý sự cố này',
    }).expect(403);
    await act(manager, {
      action: 'ASSIGN',
      version: 1,
      teamId,
      assigneeId: tech.user.id,
      note: 'Giao xử lý sự cố này',
    }).expect(201);
    await act(tech, { action: 'START', version: 2 }).expect(201);
  });
  it('chờ người dùng cần câu hỏi; incident cần nguyên nhân và kết quả', async () => {
    await act(tech, { action: 'WAIT', version: 3 }).expect(400);
    await act(tech, { action: 'WAIT', version: 3, note: 'Vui lòng cung cấp ảnh chụp lỗi.' }).expect(
      201,
    );
    await act(tech, { action: 'START', version: 4, note: 'Đã nhận thông tin bổ sung.' }).expect(
      201,
    );
    await act(tech, { action: 'RESOLVE', version: 5, note: 'Đã sửa cấu hình kết nối.' }).expect(
      400,
    );
    await act(tech, {
      action: 'RESOLVE',
      version: 5,
      note: 'Đã sửa cấu hình kết nối.',
      rootCauseId: causeId,
    }).expect(201);
    const row = await ctx.db.ticket.findUniqueOrThrow({ where: { id: ticketId } });
    expect(row).toMatchObject({ status: 'RESOLVED', version: 6, rootCauseId: causeId });
    await act(manager, { action: 'CANCEL', version: 6, note: 'Không cần hỗ trợ nữa' }).expect(400);
  });
});
