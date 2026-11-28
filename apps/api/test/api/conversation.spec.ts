import { unlink } from 'node:fs/promises';
import { resolve } from 'node:path';
import { settings } from '../../src/config/config';
import { testContext } from '../helpers/context';
describe('Trao đổi và tệp có kiểm soát quyền', () => {
  let ctx: Awaited<ReturnType<typeof testContext>>,
    user: Awaited<ReturnType<typeof ctx.actor>>,
    tech: typeof user,
    other: typeof user;
  let teamId: string, serviceId: string, ticketId: string, attachmentId: string;
  const keys: string[] = [];
  beforeAll(async () => {
    ctx = await testContext();
    user = await ctx.actor(['USER']);
    tech = await ctx.actor(['TECHNICIAN']);
    other = await ctx.actor(['ADMIN']);
    teamId = (
      await ctx.db.team.create({
        data: { name: crypto.randomUUID(), members: { create: { userId: tech.user.id } } },
      })
    ).id;
    serviceId = (await ctx.db.service.create({ data: { name: crypto.randomUUID(), teamId } })).id;
    ticketId = (
      await user.agent.post('/api/tickets').set('X-CSRF-Token', user.csrf).send({
        requestId: crypto.randomUUID(),
        title: 'Sự cố đính kèm',
        description: 'Mô tả sự cố và cần minh chứng.',
        serviceId,
        type: 'INCIDENT',
        impact: 3,
        urgency: 2,
      })
    ).body.id as string;
  });
  afterAll(async () => {
    for (const key of keys) await unlink(resolve(settings().uploadDir, key));
    await ctx.db.ticket.deleteMany({ where: { teamId } });
    await ctx.db.service.delete({ where: { id: serviceId } });
    await ctx.db.team.delete({ where: { id: teamId } });
    await ctx.close();
  });
  it('ghi chú nội bộ chỉ IT trong nhóm đọc được và không tính phản hồi đầu tiên', async () => {
    await tech.agent
      .post('/api/tickets/' + ticketId + '/comments')
      .set('X-CSRF-Token', tech.csrf)
      .send({ version: 0, internal: true, body: 'Thông tin chỉ lưu hành nội bộ IT.' })
      .expect(201);
    expect(
      (await tech.agent.get('/api/tickets/' + ticketId + '/conversation')).body.comments,
    ).toHaveLength(1);
    expect(
      (await user.agent.get('/api/tickets/' + ticketId + '/conversation')).body.comments,
    ).toHaveLength(0);
    expect((await user.agent.get('/api/tickets/' + ticketId)).body.events).toHaveLength(1);
    await other.agent.get('/api/tickets/' + ticketId + '/conversation').expect(404);
    await user.agent
      .post('/api/tickets/' + ticketId + '/comments')
      .set('X-CSRF-Token', user.csrf)
      .send({ version: 1, internal: true, body: 'Thử ghi chú nội bộ trái quyền.' })
      .expect(403);
    expect(
      (await ctx.db.ticket.findUniqueOrThrow({ where: { id: ticketId } })).firstResponseAt,
    ).toBeNull();
  });
  it('phản hồi người dùng ở trạng thái chờ tiếp tục xử lý', async () => {
    await ctx.db.ticket.update({
      where: { id: ticketId },
      data: { status: 'WAITING_USER', assigneeId: tech.user.id },
    });
    await user.agent
      .post('/api/tickets/' + ticketId + '/comments')
      .set('X-CSRF-Token', user.csrf)
      .send({ version: 1, body: 'Đây là thông tin bổ sung cần thiết.' })
      .expect(201);
    expect((await ctx.db.ticket.findUniqueOrThrow({ where: { id: ticketId } })).status).toBe(
      'IN_PROGRESS',
    );
  });
  it('upload nội bộ dùng tên lưu ngẫu nhiên; download kiểm tra cả ticket và visibility', async () => {
    await tech.agent
      .post('/api/tickets/' + ticketId + '/attachments')
      .set('X-CSRF-Token', tech.csrf)
      .field('version', '2')
      .field('internal', 'true')
      .attach('file', Buffer.from('Noi dung noi bo'), 'evidence.txt')
      .expect(201);
    const rows = await ctx.db.attachment.findMany({ where: { ticketId } });
    attachmentId = rows[0].id;
    keys.push(rows[0].storageKey);
    expect(rows[0].storageKey).not.toContain('.txt');
    expect(
      (await user.agent.get('/api/tickets/' + ticketId + '/conversation')).body.attachments,
    ).toHaveLength(0);
    const download = await tech.agent
      .get('/api/tickets/' + ticketId + '/attachments/' + attachmentId)
      .expect(200);
    expect(download.headers['content-disposition']).toContain('attachment;');
    expect(download.headers['content-type']).toContain('application/octet-stream');
    await user.agent.get('/api/tickets/' + ticketId + '/attachments/' + attachmentId).expect(404);
    await other.agent.get('/api/tickets/' + ticketId + '/attachments/' + attachmentId).expect(404);
  });
  it('từ chối file giả PNG và quá 5 MB, không tạo metadata', async () => {
    const upload = () =>
      user.agent
        .post('/api/tickets/' + ticketId + '/attachments')
        .set('X-CSRF-Token', user.csrf)
        .field('version', '3');
    await upload().attach('file', Buffer.from('<script>bad</script>'), 'fake.png').expect(400);
    await upload()
      .attach('file', Buffer.alloc(5 * 1024 * 1024 + 1, 65), 'too-large.txt')
      .expect(413);
    expect(await ctx.db.attachment.count({ where: { ticketId } })).toBe(1);
  });
});
