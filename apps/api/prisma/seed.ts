import { PrismaClient, Role } from '@prisma/client';
import * as argon2 from 'argon2';
const db = new PrismaClient();
async function seed() {
  const password = process.env.SEED_PASSWORD;
  if (!password || password.length < 12)
    throw new Error('Đặt SEED_PASSWORD từ 12 ký tự trong môi trường.');
  if (process.env.NODE_ENV === 'production')
    throw new Error('Seed mẫu không chạy trong production.');
  const passwordHash = await argon2.hash(password);
  const users: { email: string; name: string; roles: Role[] }[] = [
    { email: 'admin@itsm.local', name: 'Quản trị hệ thống', roles: [Role.USER, Role.ADMIN] },
    {
      email: 'manager@itsm.local',
      name: 'Hoàng Gia',
      roles: [Role.USER, Role.MANAGER, Role.TECHNICIAN],
    },
    { email: 'tech@itsm.local', name: 'Minh Anh', roles: [Role.USER, Role.TECHNICIAN] },
    { email: 'user@itsm.local', name: 'Ngọc Linh', roles: [Role.USER] },
  ];
  for (const user of users)
    await db.user.upsert({
      where: { email: user.email },
      create: { ...user, passwordHash },
      update: {},
    });
  console.log('Đã tạo tài khoản mẫu nếu chưa tồn tại; mật khẩu lấy từ SEED_PASSWORD.');
}
seed().finally(() => db.$disconnect());
