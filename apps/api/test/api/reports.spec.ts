import { testContext } from '../helpers/context';
import { csvCell } from '../../src/modules/reports/domain/csv';
describe('Báo cáo, cohort và CSV', () => {
  let ctx: Awaited<ReturnType<typeof testContext>>,
    user: Awaited<ReturnType<typeof ctx.actor>>,
    manager: typeof user,
    outsider: typeof user;
  let teamId: string, serviceId: string;
  const range = { from: '2026-11-01T00:00:00+07:00', to: '2026-11-30T23:59:59+07:00' };
  beforeAll(async () => {
    ctx = await testContext();
    user = await ctx.actor(['USER']);
    manager = await ctx.actor(['MANAGER']);
    outsider = await ctx.actor(['MANAGER']);
    teamId = (
      await ctx.db.team.create({
        data: { name: crypto.randomUUID(), members: { create: { userId: manager.user.id } } },
      })
    ).id;
    serviceId = (await ctx.db.service.create({ data: { name: crypto.randomUUID(), teamId } })).id;
    const base = {
      requestId: crypto.randomUUID(),
      fingerprint: 'test',
      requesterId: user.user.id,
      teamId,
      serviceId,
      title: '=1+1 công thức',
      description: 'Mô tả yêu cầu báo cáo',
      type: 'INCIDENT' as const,
      impact: 3,
      urgency: 2,
      priority: 'P3' as const,
      responseTargetMinutes: 240,
      resolutionTargetMinutes: 1440,
    };
    await ctx.db.ticket.create({
      data: { ...base, createdAt: new Date('2026-10-01'), activeSince: new Date('2026-10-01') },
    });
    await ctx.db.ticket.create({
      data: {
        ...base,
        requestId: crypto.randomUUID(),
        createdAt: new Date('2026-11-02'),
        status: 'CLOSED',
        resolvedAt: new Date('2026-11-03'),
        closedAt: new Date('2026-11-04'),
        firstResponseAt: new Date('2026-11-02T01:00Z'),
        responseDueAt: new Date('2026-11-02T04:00Z'),
        resolutionElapsedMs: 120 * 60000,
        feedback: { create: { cycle: 0, revision: 1, rating: 5, comment: 'Tốt' } },
      },
    });
  });
  afterAll(async () => {
    await ctx.db.ticket.deleteMany({ where: { teamId } });
    await ctx.db.service.delete({ where: { id: serviceId } });
    await ctx.db.team.delete({ where: { id: teamId } });
    await ctx.close();
  });
  it('phân biệt tập tạo, hoàn tất, backlog trước kỳ và mẫu số CSAT', async () => {
    const result = await manager.agent.get('/api/reports').query(range).expect(200);
    expect(result.body).toMatchObject({
      created: 1,
      completed: 1,
      backlog: 1,
      ratings: 1,
      averageRating: 5,
      csatPercent: 100,
      ratingCoveragePercent: 100,
      averageResolutionMinutes: 120,
    });
    expect(result.body.causes).toEqual([{ name: 'Chưa xác định', count: 1 }]);
  });
  it('quản lý ngoài nhóm không có dữ liệu; USER bị từ chối; tập rỗng trả null', async () => {
    await user.agent.get('/api/reports').query(range).expect(403);
    const empty = await outsider.agent.get('/api/reports').query(range).expect(200);
    expect(empty.body).toMatchObject({
      created: 0,
      backlog: 0,
      csatPercent: null,
      averageRating: null,
      slaMetPercent: null,
    });
    await manager.agent
      .get('/api/reports')
      .query({ ...range, from: '2024-01-01' })
      .expect(400);
  });
  it('CSV cùng phạm vi lọc, tiếng Việt, chống formula injection', async () => {
    const result = await manager.agent.get('/api/reports/export').query(range).expect(200);
    expect(result.headers['content-type']).toContain('text/csv');
    expect(result.text).toContain("'=1+1");
    expect(result.text.split('\r\n')).toHaveLength(2);
    const hidden = await outsider.agent.get('/api/reports/export').query(range).expect(200);
    expect(hidden.text.split('\r\n')).toHaveLength(1);
    for (const value of ['=SUM(A1)', ' +cmd', '-1', '@foo', '\tfoo', '\nbar'])
      expect(csvCell(value)).toMatch(/^"'/);
    expect(csvCell('a"b')).toBe('"a""b"');
  });
});
