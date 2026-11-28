# Kiểm tra giao diện MVP — 28/11/2026

Tự kiểm tra tuần tự, không dùng sub-agent. Mode của giao diện: Operate. Giữ Ant Design, font hệ thống và palette hiện có.

Đã xem ảnh render thực tế ở 1440px và 390px sau khi chạy E2E: `desktop.png`, `mobile.png`, `mobile-detail.png`, `reports.png`. Dữ liệu trong ảnh là fixture có nhãn mẫu, đã được dọn khỏi DB test.

Các lỗi đã sửa: footer sidebar lộ khi collapsed, menu mobile thiếu nút điều khiển, ô lọc quá hẹp, danh sách mobile thiếu trạng thái/ưu tiên, mô tả ticket bị đặt dưới hội thoại, placeholder nhạt, bộ chọn tệp tiếng Anh và số SLA đã đạt vẫn ghi “còn lại”. Feature routes được lazy-load; API 401 xóa cache/session và đưa về đăng nhập.

E2E cuối đã đi qua đầy đủ luồng người gửi/IT/quản lý/admin, không có lỗi JavaScript ở hai context USER/TECH được theo dõi; kiểm tra menu mobile và không overflow toàn trang. Kiểm tra riêng bản Docker xác nhận build FE, SPA fallback, tải lại route quản trị, login/logout hoạt động qua Nginx. Detector ở lần rà trước trả mảng rỗng; kết quả đó không thay cho việc xem ảnh và dùng luồng thật.

Giới hạn: chỉ chạy Chromium, chưa screen-reader audit chuyên sâu hoặc benchmark trên mạng yếu. Bảng quản trị/báo cáo rộng được cuộn nội bộ. Cảnh báo Vite về chunk chính còn lớn được ghi trong tài liệu vận hành. Không có thay đổi nhận diện ngoài phạm vi MVP.
