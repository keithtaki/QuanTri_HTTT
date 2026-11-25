# Hệ thống thông tin quản lý dịch vụ CNTT — ITSM

**Tên đề tài:** Phân tích, thiết kế và đề xuất xây dựng hệ thống thông tin quản lý yêu cầu hỗ trợ kỹ thuật và dịch vụ CNTT trong tổ chức.

**Trạng thái: tài liệu nghiên cứu và đề xuất, chưa triển khai phần mềm.** Repository này chỉ chứa tài liệu. Các chức năng, sơ đồ, thư viện và mốc phát triển bên dưới là phương án để xem xét trước khi lập trình, không phải tính năng đã hoạt động.

Ngày cập nhật: **25/11/2026**.

## Hệ thống giải quyết vấn đề gì?

Hệ thống tập trung các yêu cầu hỗ trợ CNTT vào một đầu mối, giúp người dùng biết yêu cầu đang ở đâu, đội IT biết ai cần xử lý việc gì và quản lý có dữ liệu để đánh giá chất lượng dịch vụ.

Những vấn đề hướng tới: yêu cầu bị thất lạc qua email/chat, phân công thiếu rõ ràng, khó theo dõi thời hạn xử lý và thiếu thống kê nguyên nhân sự cố. Đây là giả định nghiệp vụ cần kiểm chứng khi khảo sát tổ chức, chưa phải kết quả khảo sát thực tế.

Luồng chính:

```mermaid
flowchart LR
    A[Người dùng gửi yêu cầu] --> B[IT tiếp nhận và phân loại]
    B --> C[Xác định ưu tiên và SLA]
    C --> D[Phân công nhân viên]
    D --> E[Xử lý và trao đổi]
    E --> F[Xác nhận kết quả]
    F --> G[Đánh giá và đóng yêu cầu]
    G --> H[Báo cáo và cải tiến dịch vụ]
    F -->|Chưa khắc phục| E
```

Cần phân biệt **sự cố** — dịch vụ đang sử dụng bị gián đoạn — với **yêu cầu dịch vụ** — người dùng cần được cung cấp một dịch vụ như tài khoản, phần mềm hoặc thiết bị. Hai loại có thể dùng cùng nền tảng ticket nhưng cần nhãn, quy trình và báo cáo riêng. [Tham khảo khái niệm của Atlassian](https://www.atlassian.com/itsm/service-request-management).

## Những chức năng dự kiến

1. **Tài khoản và phân quyền:** người dùng, kỹ thuật viên, quản lý IT, quản trị hệ thống; giới hạn dữ liệu theo vai trò và phạm vi phụ trách.
2. **Gửi và quản lý yêu cầu:** tiêu đề, nội dung, dịch vụ, ảnh hưởng, khẩn cấp, tệp minh chứng; tìm kiếm và theo dõi trạng thái.
3. **Tiếp nhận, phân loại và ưu tiên:** phân biệt Incident/Service Request; xác định P1–P4 dựa trên ảnh hưởng và khẩn cấp.
4. **Phân công xử lý:** giao nhóm, giao người, nhận xử lý, chuyển giao và theo dõi khối lượng công việc.
5. **Trao đổi và lịch sử:** bình luận công khai, ghi chú nội bộ IT, nhật ký thay đổi, kết quả xử lý và nguyên nhân.
6. **Theo dõi SLA:** thời hạn phản hồi và thời hạn xử lý; nhận biết sắp quá hạn, quá hạn, tạm dừng đúng quy tắc.
7. **Xác nhận và đánh giá:** người gửi xác nhận kết quả, mở lại nếu chưa khắc phục, chấm 1–5 sao và góp ý.
8. **Báo cáo:** số lượng sự cố/yêu cầu, thời gian phản hồi/xử lý, tỷ lệ đạt SLA, mức hài lòng và nguyên nhân phổ biến.
9. **Quản trị danh mục:** dịch vụ, loại yêu cầu, phòng ban, nhóm IT, nguyên nhân và chính sách SLA.

Kho tri thức, phê duyệt điện tử, email tự động, SSO và tích hợp tài sản là các phần mở rộng có thứ tự ưu tiên riêng; xem [phạm vi nghiệp vụ](docs/01-tong-quan-va-nghiep-vu.md).

## Đề xuất công nghệ chính

| Thành phần | Lựa chọn đề xuất | Lý do phù hợp với đề tài |
|---|---|---|
| Frontend | **React + TypeScript** | Tách giao diện thành component; mô hình hóa rõ ticket, trạng thái, quyền; hỗ trợ bảo trì khi chức năng tăng. |
| Công cụ FE | **Vite** | Phát triển và build ứng dụng web nội bộ; phù hợp mô hình SPA gọi API riêng. |
| Giao diện nghiệp vụ | **Ant Design + Ant Design Icons** | Có Table, Form, Select, DatePicker, Upload, Drawer; phù hợp màn hình nhiều dữ liệu, có locale tiếng Việt. |
| Dữ liệu từ API | **TanStack Query + Fetch API** | Quản lý tải dữ liệu, cache, lỗi, làm mới danh sách sau thao tác; tránh tự viết lại các cơ chế này. |
| Điều hướng, thời gian, biểu đồ | **React Router, Day.js, Recharts** | Tổ chức màn hình; hỗ trợ trường ngày giờ; biểu diễn xu hướng và phân bố yêu cầu. |
| Backend | **TypeScript + Node.js + NestJS** | Thống nhất ngôn ngữ với FE; tổ chức module, service và guard cho ticket, quyền, SLA; phù hợp API có nhiều thao tác chờ CSDL và tích hợp. |
| Validation và hợp đồng API | **ValidationPipe, class-validator, class-transformer, @nestjs/swagger** | Kiểm tra dữ liệu lúc chạy và mô tả OpenAPI để FE/BE phối hợp. |
| Truy cập và thay đổi CSDL | **Prisma ORM + cơ chế migration của Prisma** | Truy vấn có kiểu, transaction và quản lý phiên bản cấu trúc dữ liệu PostgreSQL. |
| Cơ sở dữ liệu | **PostgreSQL** | Ticket liên kết nhiều thực thể; cần ràng buộc, transaction, truy vấn tổng hợp và nhiều người dùng đồng thời. |
| Đóng gói, phân phối | **Docker Compose + Nginx + GitHub Actions** | Môi trường phát triển/thử nghiệm nhất quán, reverse proxy và kiểm tra tự động khi phát triển. |

Đây là kết luận thiết kế của người phân tích, không phải khẳng định một stack tốt nhất trong mọi tổ chức. Căn cứ kỹ thuật và đánh đổi nằm trong [phân tích lựa chọn công nghệ](docs/02-de-xuat-cong-nghe.md), với nguồn chính thức được dẫn cạnh từng lựa chọn.

**Backend viết bằng TypeScript, chạy trên Node.js và dùng framework NestJS.** Node.js là môi trường chạy JavaScript, không phải tên ngôn ngữ. TypeScript được dùng ở cả FE/BE; mã backend được biên dịch thành JavaScript để chạy trên Node.js. Lựa chọn này dựa trên tính thống nhất và cách tổ chức nghiệp vụ; chưa có benchmark để kết luận hiệu năng vượt trội so với stack khác.

## Kiến trúc đề xuất

**Modular monolith:** một backend chia module rõ ràng, một cơ sở dữ liệu quan hệ, frontend độc lập. Phương án này phù hợp giai đoạn đầu vì nghiệp vụ liên quan chặt chẽ và có thể triển khai, kiểm tra, vận hành tập trung.

```mermaid
flowchart TB
    U[Người dùng / IT / Quản lý] --> W[Trình duyệt]
    W --> P[Nginx - HTTPS]
    P --> FE[Frontend React - tài nguyên tĩnh]
    P --> API[NestJS trên Node.js - REST API]
    API --> DB[(PostgreSQL)]
    API --> FILES[Kho tệp có kiểm soát truy cập]
    DB -. Outbox, khi mở rộng .-> RELAY[Tiến trình chuyển sự kiện]
    RELAY -.-> Q[Hàng đợi BullMQ - Redis]
    SCHED[Bộ lập lịch nhắc SLA, khi mở rộng] -.-> Q
    Q -.-> JOB[BullMQ worker trên Node.js]
    JOB -.-> DB
    JOB -.-> MAIL[Email / thông báo SLA]
```

Mũi tên nét đứt là phần mở rộng. Khi chỉ cần hiển thị SLA trên giao diện, backend có thể tính từ dữ liệu thời gian; chưa cần Redis/BullMQ. Khi bổ sung thông báo nền, outbox giữ sự kiện cùng transaction nghiệp vụ trước khi chuyển sang hàng đợi. Các đường phân phối FE và API nên dùng cùng origin để đơn giản hóa xác thực và cấu hình trình duyệt.

## Đọc tài liệu theo thứ tự

1. [Tổng quan, vai trò, chức năng, quy trình và SLA](docs/01-tong-quan-va-nghiep-vu.md).
2. [Công nghệ FE/BE, lý do chọn, đánh đổi và phương án thay thế](docs/02-de-xuat-cong-nghe.md).
3. [Kiến trúc, dữ liệu khái niệm, bảo mật và chỉ số báo cáo](docs/03-kien-truc-va-du-lieu.md).
4. [Lộ trình dự kiến và tiêu chí nghiệm thu](docs/04-lo-trinh-va-nghiem-thu.md).
5. [Nguồn tham khảo](docs/05-nguon-tham-khao.md).

## Những thông tin cần làm rõ trước khi xây dựng

- Quy mô người dùng, số người IT và số yêu cầu/ngày.
- Năng lực công nghệ hiện có của đội phát triển và vận hành.
- Hỗ trợ theo giờ hành chính hay 24/7; múi giờ, ngày nghỉ và cách xử lý P1 ngoài giờ.
- Dịch vụ nào cần phê duyệt; ai là người phê duyệt; kênh phê duyệt hiện có.
- Cần tích hợp tài khoản tổ chức, email, tài sản, phần mềm nội bộ nào.
- Hạ tầng đích, chính sách dữ liệu, thời hạn lưu trữ và yêu cầu sao lưu.

Các thông tin này có thể thay đổi thiết kế chi tiết. Chưa lập trình, triển khai hạ tầng hoặc cam kết mức dịch vụ dựa trên tài liệu này.
