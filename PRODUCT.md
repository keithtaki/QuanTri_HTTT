# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React, TypeScript, Vite, Ant Design; NestJS, Prisma, PostgreSQL. Theo README đã thống nhất.

## Users

Nhân viên gửi yêu cầu; kỹ thuật viên giải quyết ticket; quản lý IT điều phối và đọc báo cáo; quản trị viên quản lý tài khoản và danh mục.

## Product Purpose

Tập trung yêu cầu hỗ trợ CNTT, xác định người phụ trách, theo dõi SLA và chất lượng dịch vụ. Luồng và tiêu chí nghiệm thu theo docs/01 và docs/04.

## Operating Context

Cổng web nội bộ tiếng Việt. Bắt đầu với SLA 24/7 minh họa. Múi giờ hiển thị Asia/Ho_Chi_Minh là giả định của bản triển khai; chưa có môi trường sản xuất được chỉ định.

## Capabilities and Constraints

MVP gồm tài khoản/phân quyền, danh mục, ticket, phân công, workflow, trao đổi/tệp, SLA, đánh giá và báo cáo. Làm tuần tự, commit theo chức năng trên HoangGia, không dùng sub-agent.

## Evidence on Hand

Bộ tài liệu docs/01–05 là yêu cầu thiết kế. Dữ liệu trình diễn phải được ghi rõ là mẫu, không mô tả là dữ liệu vận hành thực tế.

## Product Principles

- Người dùng biết yêu cầu đang ở đâu và bước tiếp theo là gì.
- IT có hàng đợi rõ ràng và có thể giải thích mọi thay đổi.
- Backend kiểm soát quyền, SLA và tính đúng của dữ liệu.
- Giao diện có trạng thái tải, trống, lỗi và xung đột; dùng được bằng bàn phím và màn hình nhỏ.
