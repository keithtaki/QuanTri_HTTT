import { INestApplication } from '@nestjs/common';
import { PrismaClient, Role } from '@prisma/client';
import * as argon2 from 'argon2';
import request from 'supertest';
import { buildApp } from '../../src/bootstrap';
export async function testContext() {
  if (
    process.env.NODE_ENV !== 'test' ||
    !new URL(process.env.DATABASE_URL!).pathname.endsWith('_test')
  )
    throw new Error('Use isolated test database');
  const db = new PrismaClient();
  const { app } = await buildApp();
  await app.init();
  const userIds: string[] = [];
  const password = 'Test-only-password-2026';
  const passwordHash = await argon2.hash(password);
  async function actor(roles: Role[]) {
    const email = 'test-' + crypto.randomUUID() + '@tests.local';
    const user = await db.user.create({ data: { email, name: 'Test user', roles, passwordHash } });
    userIds.push(user.id);
    const agent = request.agent(app.getHttpServer());
    const login = await agent.post('/api/auth/login').send({ email, password }).expect(200);
    return { user, agent, csrf: login.body.csrfToken as string };
  }
  async function close() {
    await db.auditLog.deleteMany({ where: { actorId: { in: userIds } } });
    await db.user.deleteMany({ where: { id: { in: userIds } } });
    await app.close();
    await db.$disconnect();
  }
  return { db, app: app as INestApplication, actor, close };
}
