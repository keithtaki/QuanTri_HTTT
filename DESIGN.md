---
name: ITSM — Trung tâm dịch vụ CNTT
description: Giao diện thao tác nghiệp vụ bằng tiếng Việt, ưu tiên nội dung yêu cầu và trạng thái xử lý.
colors:
  primary: "#216855"
  navigation: "#123d35"
  navigation-selected: "#24624f"
  text: "#20332e"
  secondary-text: "#64736c"
  background: "#f4f6f5"
  surface: "#ffffff"
  border: "#e0e7e2"
  internal-note: "#faf8ef"
typography:
  body:
    fontFamily: "Segoe UI, system-ui, sans-serif"
  small:
    fontSize: "13px"
    lineHeight: 1.7
rounded:
  control: "8px"
  surface: "12px"
spacing:
  small: "12px"
  medium: "20px"
  large: "24px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    rounded: "{rounded.control}"
---

## Overview

Hệ thống được trích từ `apps/web/src/main.tsx`, `apps/web/src/app/styles.css` và màn hình đã chạy E2E. Giữ giao diện thao tác nội bộ: người dùng tìm được trạng thái, người phụ trách và bước tiếp theo; dùng Ant Design cho biểu mẫu, bảng và hội thoại.

## Colors

Xanh đậm dành cho điều hướng; xanh chính cho thao tác và liên kết. Nội dung trên nền trắng, trang trên nền xám sáng. Ghi chú nội bộ có nền vàng nhạt và nhãn rõ ràng. Trạng thái dùng Tag có chữ; không truyền đạt quyền hoặc vi phạm chỉ bằng màu.

## Typography

Font hệ thống hỗ trợ tiếng Việt, tiêu đề Ant Design phân cấp. Nội dung dài xuống dòng và giữ đoạn; phần mô tả giới hạn 75ch. Số liệu và thời gian dùng tabular numerals. Chỉ tên tài khoản ở thanh đầu trang mobile được rút gọn; nội dung ticket phải đọc đầy đủ.

## Layout

Sidebar rộng 232px, workspace tối đa 1600px. Desktop có lề 36px và chi tiết chia hai cột 2:1. Dưới 992px dùng một cột, sidebar mở bằng nút có nhãn. Dưới 768px danh sách gộp trạng thái, ưu tiên và người phụ trách vào ô ticket. Dưới 601px lề 16px, bộ lọc tìm kiếm/ngày chiếm hàng riêng. Bảng nhiều cột cuộn trong vùng của bảng, không kéo ngang toàn trang.

## Elevation & Depth

Các vùng nội dung phân biệt bằng nền và viền mảnh, không thêm bóng trang trí. Modal chỉ dành cho biểu mẫu thao tác cần xác nhận; biểu đồ hiển thị dữ liệu ngay, không chờ hoạt ảnh.

## Shapes

Control bo góc 8px, vùng nội dung 12px. Icon từ Ant Design; icon trang trí đặt `aria-hidden`, nút chỉ có icon phải có tên truy cập.

## Components

- Biểu mẫu có label, validation và lỗi API; nút gửi báo đang xử lý để hạn chế gửi lặp.
- `QueryState` hiển thị tải/lỗi và cho thử lại. Dữ liệu trống phải có thông báo.
- SLA tách phản hồi/xử lý; phân biệt còn lại, vượt ngân sách và thời gian đã dùng.
- Báo cáo ghi tập đo/mẫu số; backlog ghi rõ là hiện tại, không giả định là ảnh chụp cuối kỳ.
- Tệp có nút chọn tiếng Việt, tên tệp và giới hạn; không có đường dẫn storage công khai.
- Focus dùng outline; tôn trọng `prefers-reduced-motion`.

## Do's and Don'ts

- Giữ thuật ngữ Việt nhất quán giữa danh sách, chi tiết và lịch sử.
- Giữ quyền nghiệp vụ ở backend; UI chỉ phản ánh quyền được trả về.
- Không đặt thông tin nội bộ vào màn hình của người gửi.
- Không thêm dữ liệu giả mà không ghi rõ là mẫu; không suy diễn hiệu suất nhân viên từ số ticket.
