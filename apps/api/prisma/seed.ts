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
  const department = await db.department.upsert({
    where: { name: 'Văn phòng' },
    create: { name: 'Văn phòng' },
    update: {},
  });
  const team = await db.team.upsert({
    where: { name: 'IT Helpdesk' },
    create: { name: 'IT Helpdesk' },
    update: {},
  });
  for (const email of ['manager@itsm.local', 'tech@itsm.local']) {
    const user = await db.user.findUniqueOrThrow({ where: { email } });
    await db.teamMember.upsert({
      where: { userId_teamId: { userId: user.id, teamId: team.id } },
      create: { userId: user.id, teamId: team.id },
      update: {},
    });
  }
  await db.user.updateMany({
    where: { departmentId: null },
    data: { departmentId: department.id },
  });
  for (const [name, description] of [
    ['Mạng & kết nối', 'Wifi, mạng nội bộ và kết nối Internet'],
    ['Tài khoản & truy cập', 'Tài khoản, mật khẩu và quyền truy cập'],
    ['Phần mềm nghiệp vụ', 'Cài đặt và hỗ trợ ứng dụng'],
    ['Thiết bị văn phòng', 'Máy tính, máy in và thiết bị ngoại vi'],
  ])
    await db.service.upsert({
      where: { name },
      create: { name, description, teamId: team.id },
      update: {},
    });
  for (const name of [
    'Cấu hình chưa đúng',
    'Lỗi phần mềm',
    'Sự cố phần cứng',
    'Kết nối mạng',
    'Chưa xác định',
  ])
    await db.rootCause.upsert({ where: { name }, create: { name }, update: {} });
  console.log('Đã tạo tài khoản và danh mục mẫu nếu chưa tồn tại; mật khẩu lấy từ SEED_PASSWORD.');
}
seed().finally(() => db.$disconnect());
