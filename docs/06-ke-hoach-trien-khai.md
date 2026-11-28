# Kế hoạch triển khai MVP

Nhánh: `HoangGia`. Thực hiện tuần tự trong một phiên làm việc, không dùng sub-agent. Mỗi chức năng có commit riêng sau kiểm tra phù hợp. Phạm vi là MVP trong tài liệu 01–04; email nền, SSO, CMDB và phê duyệt điện tử vẫn là mở rộng.

## Thứ tự và tiêu chí hoàn thành

1. [x] Nền tảng và tài khoản: npm workspaces, PostgreSQL/Prisma, NestJS/React, đăng nhập, session có thể thu hồi, CSRF, phân quyền và giao diện ứng dụng. Đạt build/typecheck, unit/component test và 4 kiểm thử API xác thực trên PostgreSQL.
2. [x] Quản trị danh mục: tài khoản/vai trò, phòng ban, nhóm IT, dịch vụ, nguyên nhân; dữ liệu ngừng hoạt động giữ lịch sử.
3. [x] Yêu cầu hỗ trợ: tạo ticket, mã duy nhất, phân loại/ưu tiên, tìm kiếm/lọc/phân trang và giới hạn dữ liệu theo người/nhóm.
4. [x] Điều phối và workflow: tiếp nhận, phân công/nhận việc, xử lý, chờ bổ sung, kết quả, hủy; lịch sử và chống ghi đè đồng thời.
5. [x] Trao đổi và tệp: bình luận công khai/nội bộ, tệp đính kèm có giới hạn và kiểm soát quyền.
6. [x] SLA: snapshot chính sách, phản hồi đầu tiên, tạm dừng/tiếp tục, vi phạm không bị xóa, bộ lọc cảnh báo và cấu hình chính sách.
7. [x] Xác nhận và đánh giá: đóng/mở lại, CSAT, giữ lịch sử đánh giá qua các lần mở lại.
8. [x] Báo cáo: khối lượng, backlog, SLA, thời gian xử lý, nguyên nhân, mức hài lòng, tải nhân viên và CSV theo quyền.
9. [x] Hoàn thiện và vận hành MVP: OpenAPI/kiểu FE, kiểm thử API/transaction trên PostgreSQL, E2E đa vai trò, responsive, Docker, cấu hình CI, backup/restore và hướng dẫn chạy. CI thực tế xem run theo SHA; hoàn thành MVP không đồng nghĩa go-live production.

## Giả định triển khai

- Web nội bộ tiếng Việt, thời gian lưu UTC và hiển thị theo Asia/Ho_Chi_Minh; chính sách SLA mẫu dùng 24/7, cấu hình theo ưu tiên và có thể theo dịch vụ.
- Một người có nhiều vai trò; ADMIN quản trị cấu hình, không tự có quyền đọc ticket của người khác. MANAGER/TECHNICIAN chỉ xử lý trong nhóm được giao.
- Bản đầu dùng session PostgreSQL, polling khi cần; không yêu cầu Redis để hiển thị SLA.
- Dữ liệu seed chỉ là dữ liệu mẫu; mật khẩu do môi trường cung cấp, không có tài khoản sản xuất mặc định.
- Công nghệ khóa theo bộ phiên bản thực sự kiểm thử. PostgreSQL cục bộ dành riêng cho kiểm tra, không sử dụng CSDL của ứng dụng khác trên máy.

## Bằng chứng

Các mục chỉ được đánh dấu hoàn tất sau khi có code và kiểm tra. Kết quả, giới hạn và các lệnh kiểm thử thực tế được cập nhật tại đây và tài liệu vận hành khi hoàn thành.

- Chức năng ticket: 11 API tests tổng cộng, 10 unit cases và 1 component test đạt; build/typecheck/lint đạt. Kiểm tra gồm idempotency không phụ thuộc thứ tự JSON, ma trận ưu tiên, lọc và cách ly dữ liệu.
- Workflow: 15 API tests tổng cộng đạt; kiểm tra xung đột đồng thời, phân công hợp lệ, thứ tự trạng thái, câu hỏi và nguyên nhân bắt buộc. Build/typecheck/lint đạt.
- Trao đổi/tệp: 19 API tests tổng cộng đạt, gồm ẩn ghi chú và metadata/tải tệp nội bộ, tiếp tục sau phản hồi, kiểm tra định dạng và giới hạn 5 MB. Build/typecheck/lint đạt.
- SLA: 23 API tests tổng cộng đạt. Kiểm tra snapshot/version, phản hồi đầu tiên, tạm dừng/tiếp tục, lọc vi phạm và áp dụng lại không xóa dấu vi phạm. Chính sách 24/7; chưa gửi cảnh báo nền.
- Xác nhận/CSAT: 26 API tests tổng cộng đạt; chỉ người gửi đóng/mở lại/đánh giá, lưu revision và chu kỳ đánh giá, giữ ngân sách/vi phạm khi mở lại. Build/typecheck/lint đạt.
- Báo cáo: 29 API tests tổng cộng đạt. Kiểm tra backlog trước kỳ, cohort hoàn tất, mẫu số CSAT, quyền nhóm và CSV chống formula injection. Tổng hợp giới hạn 10.000 bản ghi mỗi tập; báo lỗi yêu cầu thu hẹp khi vượt, không cắt ngầm.
- Nghiệm thu cuối: 10 unit cases, 1 component test, 2 integration tests và 30 API tests/8 suites đạt. E2E Chromium đa vai trò đạt, có kiểm tra mobile/menu/overflow. Cài sạch, lint/format/typecheck/build, Prisma generate/migrate, sinh OpenAPI ổn định và npm audit (0 lỗ hổng được báo) đạt.
- Docker đã build và khởi động thật: DB/API healthy, migration exit 0, tạo admin, login/logout, trang quản trị và SPA reload qua Nginx đạt. Đã kiểm tra lệnh xuất dump và sao chép uploads của Docker.
- Backup/restore PostgreSQL test đạt đối chiếu số bản ghi, metadata, kích thước và SHA-256 tệp. Tài liệu [07 — chạy từng bước](07-huong-dan-chay-du-an.md) và [08 — vận hành/nghiệm thu](08-van-hanh-va-nghiem-thu.md) ghi lệnh, bằng chứng AC-01–18 và giới hạn. Dev API/Vite được khởi động và kiểm tra health qua cả hai cổng.
