import request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { PrismaClient, Role } from '@prisma/client';
import * as argon2 from 'argon2';
import { buildApp } from '../../src/bootstrap';

describe('Session và CSRF trên PostgreSQL', () => {
  let app: INestApplication;
  let db: PrismaClient;
  let userId: string;
  const email = 'auth-' + Date.now() + '@tests.local';
  const password = 'Test-only-password-2026';
  beforeAll(async () => {
    db = new PrismaClient();
    const user = await db.user.create({
      data: {
        email,
        name: 'Test auth',
        roles: [Role.USER],
        passwordHash: await argon2.hash(password),
      },
    });
    userId = user.id;
    ({ app } = await buildApp());
    await app.init();
  });
  afterAll(async () => {
    await db.user.delete({ where: { id: userId } });
    await app.close();
    await db.$disconnect();
  });
  it('từ chối truy cập chưa đăng nhập và nguồn đăng nhập lạ', async () => {
    await request(app.getHttpServer()).get('/api/auth/me').expect(401);
    await request(app.getHttpServer())
      .post('/api/auth/login')
      .set('Origin', 'https://untrusted.example')
      .send({ email, password })
      .expect(403);
  });
  it('từ chối dữ liệu ngoài DTO', async () => {
    await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email, password, roles: ['ADMIN'] })
      .expect(400);
  });
  it('tạo cookie HttpOnly, kiểm tra CSRF và thu hồi sau đăng xuất', async () => {
    const agent = request.agent(app.getHttpServer());
    const login = await agent.post('/api/auth/login').send({ email, password }).expect(200);
    expect(String(login.headers['set-cookie'])).toContain('HttpOnly');
    expect(login.body.user.passwordHash).toBeUndefined();
    await agent.get('/api/auth/me').expect(200);
    await agent.post('/api/auth/logout').expect(403);
    const oldCookie = login.headers['set-cookie'];
    await agent
      .post('/api/auth/logout')
      .set('X-CSRF-Token', login.body.csrfToken as string)
      .expect(200);
    await request(app.getHttpServer()).get('/api/auth/me').set('Cookie', oldCookie).expect(401);
  });
  it('phiên hết hạn không được đọc dữ liệu và phiên mới vẫn hoạt động', async () => {
    const agent = request.agent(app.getHttpServer());
    await agent.post('/api/auth/login').send({ email, password }).expect(200);
    await db.session.updateMany({ where: { userId }, data: { expiresAt: new Date(0) } });
    await agent.get('/api/auth/me').expect(401);
    await agent.post('/api/auth/login').send({ email, password }).expect(200);
    await agent.get('/api/auth/me').expect(200);
  });
  it('khóa tài khoản vô hiệu hóa phiên đang hoạt động', async () => {
    const agent = request.agent(app.getHttpServer());
    await agent.post('/api/auth/login').send({ email, password }).expect(200);
    await db.user.update({ where: { id: userId }, data: { active: false } });
    await agent.get('/api/auth/me').expect(401);
  });
});
