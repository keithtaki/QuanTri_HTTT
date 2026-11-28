import { Role } from '@prisma/client';
import { testContext } from '../helpers/context';
describe('Quản trị danh mục và tài khoản', () => {
  let ctx: Awaited<ReturnType<typeof testContext>>;
  let admin: Awaited<ReturnType<typeof ctx.actor>>;
  let user: typeof admin;
  const teamIds: string[] = [];
  const serviceIds: string[] = [];
  beforeAll(async () => {
    ctx = await testContext();
    admin = await ctx.actor([Role.USER, Role.ADMIN]);
    user = await ctx.actor([Role.USER]);
  });
  afterAll(async () => {
    await ctx.db.service.deleteMany({ where: { id: { in: serviceIds } } });
    await ctx.db.team.deleteMany({ where: { id: { in: teamIds } } });
    await ctx.close();
  });
  it('người dùng không thể đọc danh sách tài khoản hoặc tạo danh mục', async () => {
    await user.agent.get('/api/users').expect(403);
    await user.agent
      .post('/api/organization/teams')
      .set('X-CSRF-Token', user.csrf)
      .send({ name: 'Forbidden' })
      .expect(403);
  });
  it('quản trị tạo nhóm/dịch vụ; ngừng hoạt động giữ dữ liệu nhưng ẩn khỏi danh mục người dùng', async () => {
    const team = await admin.agent
      .post('/api/organization/teams')
      .set('X-CSRF-Token', admin.csrf)
      .send({ name: 'Team ' + Date.now() })
      .expect(201);
    teamIds.push(team.body.id as string);
    const service = await admin.agent
      .post('/api/catalog/services')
      .set('X-CSRF-Token', admin.csrf)
      .send({ name: 'Service ' + Date.now(), teamId: team.body.id })
      .expect(201);
    serviceIds.push(service.body.id as string);
    await admin.agent
      .patch('/api/catalog/services/' + service.body.id)
      .set('X-CSRF-Token', admin.csrf)
      .send({ name: service.body.name, teamId: team.body.id, active: false })
      .expect(200);
    const catalog = await user.agent.get('/api/catalog').expect(200);
    expect((catalog.body.services as { id: string }[]).some((s) => s.id === service.body.id)).toBe(
      false,
    );
    expect(await ctx.db.service.count({ where: { id: service.body.id as string } })).toBe(1);
  });
  it('không trả mật khẩu và không cho quản trị tự gỡ quyền', async () => {
    const result = await admin.agent.get('/api/users').expect(200);
    expect((result.body as object[]).every((row) => !('passwordHash' in row))).toBe(true);
    await admin.agent
      .patch('/api/users/' + admin.user.id)
      .set('X-CSRF-Token', admin.csrf)
      .send({ roles: ['USER'] })
      .expect(403);
  });
});
