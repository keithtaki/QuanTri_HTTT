import { PrismaClient } from '@prisma/client';
import argon2 from 'argon2';
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase(),
  name = process.env.ADMIN_NAME?.trim() ?? 'Quản trị hệ thống',
  password = process.env.ADMIN_PASSWORD;
if (!email || !email.includes('@') || !password || password.length < 12)
  throw new Error(
    'Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters) in the environment.',
  );
const db = new PrismaClient();
try {
  await db.user.create({
    data: { email, name, roles: ['ADMIN', 'USER'], passwordHash: await argon2.hash(password) },
  });
  console.log('Đã tạo tài khoản quản trị. Không thay đổi tài khoản hiện có.');
} finally {
  await db.$disconnect();
}
