import { test, expect, type Page } from '@playwright/test';
import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';
import { unlink, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
const db = new PrismaClient();
const suffix = crypto.randomUUID();
const password = 'E2e-only-password-2026';
const emails = {
  user: 'e2e-user-' + suffix + '@tests.local',
  tech: 'e2e-tech-' + suffix + '@tests.local',
  manager: 'e2e-manager-' + suffix + '@tests.local',
  admin: 'e2e-admin-' + suffix + '@tests.local',
};
let teamId: string, serviceId: string, causeId: string;
const userIds: string[] = [];
async function login(page: Page, role: keyof typeof emails) {
  await page.goto('/');
  await page.getByLabel('Email', { exact: true }).fill(emails[role]);
  await page.getByLabel('Mật khẩu', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Yêu cầu hỗ trợ', exact: true })).toBeVisible();
}
test.beforeAll(async () => {
  const hash = await argon2.hash(password);
  for (const role of ['user', 'tech', 'manager', 'admin'] as const) {
    const user = await db.user.create({
      data: {
        email: emails[role],
        name: {
          user: 'Lan Nguyễn · dữ liệu mẫu',
          tech: 'Minh IT · dữ liệu mẫu',
          manager: 'Quản lý IT · dữ liệu mẫu',
          admin: 'Quản trị · dữ liệu mẫu',
        }[role],
        passwordHash: hash,
        roles: [
          ({ user: 'USER', tech: 'TECHNICIAN', manager: 'MANAGER', admin: 'ADMIN' } as const)[role],
        ],
      },
    });
    userIds.push(user.id);
  }
  teamId = (
    await db.team.create({
      data: {
        name: 'Helpdesk · mẫu ' + suffix.slice(0, 6),
        members: { create: [{ userId: userIds[1] }, { userId: userIds[2] }] },
      },
    })
  ).id;
  serviceId = (
    await db.service.create({
      data: { name: 'Phần mềm nghiệp vụ · mẫu ' + suffix.slice(0, 6), teamId },
    })
  ).id;
  causeId = (
    await db.rootCause.create({ data: { name: 'Sai cấu hình · mẫu ' + suffix.slice(0, 6) } })
  ).id;
  await mkdir('.impeccable/review', { recursive: true });
});
test.afterAll(async () => {
  const attachments = await db.attachment.findMany({ where: { ticket: { teamId } } });
  for (const a of attachments) await unlink(resolve('.data/e2e-uploads', a.storageKey));
  await db.ticket.deleteMany({ where: { teamId } });
  await db.service.delete({ where: { id: serviceId } });
  await db.team.delete({ where: { id: teamId } });
  await db.rootCause.delete({ where: { id: causeId } });
  await db.auditLog.deleteMany({ where: { actorId: { in: userIds } } });
  await db.user.deleteMany({ where: { id: { in: userIds } } });
  await db.$disconnect();
});
test('luồng đa vai trò: gửi → nhận → trao đổi/tệp → hoàn tất → mở lại → đóng/đánh giá → báo cáo', async ({
  browser,
}) => {
  const userContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const techContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const user = await userContext.newPage(),
    tech = await techContext.newPage();
  const jsErrors: string[] = [];
  for (const p of [user, tech]) p.on('pageerror', (e) => jsErrors.push(e.message));
  await login(user, 'user');
  await user.getByRole('button', { name: 'Gửi yêu cầu', exact: true }).click();
  await user
    .getByLabel('Tiêu đề', { exact: true })
    .fill('Không truy cập được phần mềm kế toán · dữ liệu mẫu');
  await user.getByLabel('Dịch vụ cần hỗ trợ', { exact: true }).click();
  await user.getByText('Phần mềm nghiệp vụ · mẫu ' + suffix.slice(0, 6), { exact: true }).click();
  await user
    .getByLabel('Mô tả chi tiết', { exact: true })
    .fill(
      'Ứng dụng báo lỗi kết nối khi mở báo cáo tháng. Đã kiểm tra kết nối mạng và khởi động lại máy.',
    );
  await user.getByRole('button', { name: 'Gửi yêu cầu', exact: true }).click();
  await expect(user.getByRole('heading', { name: /IT-.*Không truy cập/ })).toBeVisible();
  await expect(user).toHaveURL(/\/tickets\/c[a-z0-9]+$/);
  const ticketUrl = user.url();
  await login(tech, 'tech');
  await tech.goto(ticketUrl);
  await tech.getByRole('button', { name: 'Tiếp nhận', exact: true }).click();
  await tech.getByRole('button', { name: 'Xác nhận thao tác' }).click();
  await expect(tech.getByRole('button', { name: 'Tự nhận xử lý', exact: true })).toBeVisible();
  await tech.getByRole('button', { name: 'Tự nhận xử lý', exact: true }).click();
  await tech.getByLabel('Lý do / ghi nhận').fill('Nhận xử lý yêu cầu theo phân công của nhóm.');
  await tech.getByRole('button', { name: 'Xác nhận thao tác' }).click();
  await tech.getByRole('button', { name: 'Bắt đầu / tiếp tục xử lý' }).click();
  await tech.getByRole('button', { name: 'Xác nhận thao tác' }).click();
  await expect(tech.getByRole('button', { name: 'Yêu cầu bổ sung', exact: true })).toBeVisible();
  await tech.getByLabel('Ghi chú / tệp nội bộ IT').check();
  await tech
    .getByLabel('Ghi chú nội bộ', { exact: true })
    .fill('Ghi chú nội bộ: đang kiểm tra cấu hình máy chủ.');
  await tech.getByRole('button', { name: 'Lưu ghi chú' }).click();
  await expect(
    tech.getByText('Ghi chú nội bộ: đang kiểm tra cấu hình máy chủ.', { exact: true }),
  ).toBeVisible();
  await tech.getByLabel('Ghi chú / tệp nội bộ IT').uncheck();
  await tech.getByRole('button', { name: 'Yêu cầu bổ sung', exact: true }).click();
  await tech
    .getByLabel('Câu hỏi gửi người dùng')
    .fill('Bạn vui lòng gửi thông báo lỗi và thời điểm xảy ra.');
  await tech.getByRole('button', { name: 'Xác nhận thao tác' }).click();
  await user.reload();
  await expect(user.getByText('Chờ người dùng', { exact: true }).first()).toBeVisible();
  await expect(
    user.getByText('Ghi chú nội bộ: đang kiểm tra cấu hình máy chủ.', { exact: true }),
  ).toHaveCount(0);
  await user
    .getByLabel('Nội dung phản hồi công khai')
    .fill('Lỗi kết nối xảy ra lúc 09:00 khi mở báo cáo.');
  await user.getByRole('button', { name: 'Gửi phản hồi' }).click();
  await user.locator('#ticket-file').setInputFiles({
    name: 'minh-chung.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('Thong bao loi ket noi - du lieu mau'),
  });
  await user.getByRole('button', { name: 'Tải tệp lên' }).click();
  await expect(user.getByRole('link', { name: 'minh-chung.txt' })).toBeVisible();
  await tech.reload();
  await expect(tech.getByRole('button', { name: 'Hoàn tất xử lý' })).toBeVisible();
  await tech.screenshot({
    path: '.impeccable/review/desktop.png',
    fullPage: true,
    animations: 'disabled',
  });
  await user.setViewportSize({ width: 390, height: 844 });
  await user.screenshot({
    path: '.impeccable/review/mobile-detail.png',
    fullPage: true,
    animations: 'disabled',
  });
  expect(await user.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await user.goto('/tickets');
  await expect(user.getByRole('heading', { name: 'Yêu cầu hỗ trợ', exact: true })).toBeVisible();
  await user.screenshot({
    path: '.impeccable/review/mobile.png',
    fullPage: true,
    animations: 'disabled',
  });
  expect(await user.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await user.getByRole('button', { name: 'Mở điều hướng' }).click();
  await expect(user.getByRole('menuitem', { name: 'Yêu cầu hỗ trợ' })).toBeVisible();
  await user.getByRole('button', { name: 'Đóng điều hướng' }).click();
  await user.setViewportSize({ width: 1440, height: 1000 });
  async function resolveTicket() {
    await tech.getByRole('button', { name: 'Hoàn tất xử lý' }).click();
    await tech.getByLabel('Nguyên nhân', { exact: true }).click();
    await tech.getByText('Sai cấu hình · mẫu ' + suffix.slice(0, 6), { exact: true }).click();
    await tech
      .getByLabel('Kết quả xử lý', { exact: true })
      .fill('Đã điều chỉnh cấu hình kết nối và kiểm tra báo cáo.');
    await tech.getByRole('button', { name: 'Xác nhận thao tác' }).click();
    await expect(tech.getByText('Đã xử lý', { exact: true }).first()).toBeVisible();
  }
  await resolveTicket();
  await user.goto(ticketUrl);
  await user.getByRole('button', { name: 'Mở lại yêu cầu' }).click();
  await user.getByLabel('Lý do / ghi nhận').fill('Vẫn xảy ra lỗi khi xuất báo cáo chi tiết.');
  await user.getByRole('button', { name: 'Xác nhận thao tác' }).click();
  await expect(user.getByText('Đang xử lý', { exact: true }).first()).toBeVisible();
  await tech.reload();
  await resolveTicket();
  await user.reload();
  await user.getByRole('button', { name: 'Xác nhận đã khắc phục' }).click();
  await user.getByRole('button', { name: 'Xác nhận thao tác' }).click();
  await expect(user.getByText('Đã đóng', { exact: true }).first()).toBeVisible();
  await user.locator('.ant-form .ant-rate-star').nth(4).click();
  await user.getByLabel('Góp ý', { exact: true }).fill('Hỗ trợ rõ ràng, đã sử dụng được báo cáo.');
  await user.getByRole('button', { name: 'Lưu đánh giá' }).click();
  await expect(user.getByText('Đang có hiệu lực', { exact: true })).toBeVisible();
  const manager = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await login(manager, 'manager');
  await manager.getByRole('menuitem', { name: 'Báo cáo dịch vụ' }).click();
  await expect(manager.getByText('Đạt cả hai SLA', { exact: true })).toBeVisible();
  const download = manager.waitForEvent('download');
  await manager.getByRole('button', { name: 'Xuất yêu cầu trong kỳ (CSV)' }).click();
  expect((await download).suggestedFilename()).toContain('.csv');
  await manager.screenshot({
    path: '.impeccable/review/reports.png',
    fullPage: true,
    animations: 'disabled',
  });
  const admin = await browser.newPage();
  await login(admin, 'admin');
  await admin.getByRole('menuitem', { name: 'Quản trị', exact: true }).click();
  await expect(admin.getByRole('tab', { name: 'Tài khoản' })).toBeVisible();
  await admin.goto(ticketUrl);
  await expect(
    admin.getByText('Không tìm thấy yêu cầu trong phạm vi truy cập của bạn.'),
  ).toBeVisible();
  await user.getByRole('button', { name: 'Đăng xuất', exact: true }).click();
  await expect(user.getByRole('heading', { name: 'Đăng nhập', exact: true })).toBeVisible();
  expect(jsErrors).toEqual([]);
  await userContext.close();
  await techContext.close();
  await manager.close();
  await admin.close();
});
