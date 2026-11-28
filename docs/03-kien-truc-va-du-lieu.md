# Kiến trúc, dữ liệu và nguyên tắc kỹ thuật

Tài liệu này giữ mô hình thiết kế khái niệm ban đầu. MVP đã có trên `HoangGia`; cấu trúc thực tế nằm trong `apps/api/src/modules`, schema/migration trong `apps/api/prisma` và hợp đồng ở `docs/api/openapi.json`. Xem [nghiệm thu](08-van-hanh-va-nghiem-thu.md) để phân biệt phần đã triển khai và phần mở rộng.

## Kiến trúc tổng thể

Chọn **modular monolith**: backend viết bằng TypeScript, dùng NestJS trên Node.js, được tổ chức theo phân hệ nghiệp vụ nhưng triển khai như một ứng dụng. Frontend là ứng dụng React gọi REST API; Prisma là lớp truy cập dữ liệu PostgreSQL.

```mermaid
flowchart TB
    B[Trình duyệt - React / TypeScript / Ant Design] -->|HTTPS| RP[Nginx / Reverse proxy]
    RP --> API[NestJS trên Node.js - REST API]
    subgraph BACKEND[Backend modular monolith]
        API --> AUTH[Xác thực và kiểm tra quyền]
        AUTH --> TICKET[Yêu cầu và điều phối]
        AUTH --> CAT[Danh mục dịch vụ]
        AUTH --> RPT[Báo cáo]
        TICKET --> SLA[Rule trạng thái và SLA]
        TICKET --> HIST[Trao đổi và lịch sử]
        TICKET --> CSAT[Đánh giá]
        SLA --> DATA[Lớp truy cập dữ liệu - Prisma ORM]
        HIST --> DATA
        CSAT --> DATA
        CAT --> DATA
        RPT --> DATA
    end
    DATA --> PG[(PostgreSQL)]
    TICKET --> STORAGE[Kho tệp được bảo vệ]
    PG -. Outbox, khi mở rộng .-> RELAY[Tiến trình chuyển sự kiện]
    RELAY -.-> QUEUE[Hàng đợi BullMQ - Redis]
    SCHED[Bộ lập lịch nhắc SLA, khi mở rộng] -.-> QUEUE
    QUEUE -.-> WORKER[BullMQ worker trên Node.js]
    WORKER -.-> PG
    WORKER -.-> CHANNEL[Email hoặc kênh tổ chức]
```

Các đường nét đứt thuộc phương án tác vụ nền mở rộng. MVP tính và hiển thị SLA từ dữ liệu trong PostgreSQL, chưa cần Redis/BullMQ. Bộ lập lịch tạo job kiểm tra thời hạn; worker đọc dữ liệu và chính sách hiện hành trước khi gửi cảnh báo.

### Vì sao chọn cách tổ chức này?

- Phân công, trạng thái, SLA và lịch sử liên quan chặt chẽ; có thể cập nhật trong một transaction.
- Dễ chạy thử và truy vết một yêu cầu từ giao diện đến dữ liệu.
- Đội chưa phải vận hành nhiều service, hệ thống discovery hoặc transaction phân tán.
- Module có ranh giới rõ vẫn có thể tách khi nhu cầu tải hoặc tổ chức đội ngũ chứng minh cần thiết.

Microservices là lựa chọn tương lai có điều kiện, không là yêu cầu của một hệ thống ITSM chỉ vì có nhiều chức năng.

### Trách nhiệm từng lớp

| Lớp | Trách nhiệm | Không giao cho lớp này |
|---|---|---|
| Frontend | Hiển thị, nhập dữ liệu, lọc/tìm kiếm, trạng thái tải/lỗi | Quyết định quyền cuối cùng hoặc tự tính SLA có thẩm quyền |
| API | Xác thực, nhận request, validation cấu trúc, trả response | Chứa toàn bộ luật nghiệp vụ trong từng endpoint |
| Nghiệp vụ | Workflow, phân công, quyền theo đối tượng, SLA, đánh giá | Phụ thuộc trực tiếp vào component giao diện |
| Truy cập dữ liệu | Truy vấn, transaction, index, lưu lịch sử | Tự thay đổi ý nghĩa trạng thái hoặc chính sách SLA |
| Worker, mở rộng | Thông báo, retry, nhắc quá hạn, xử lý tệp nền | Làm nơi duy nhất lưu trạng thái nghiệp vụ |

Trong NestJS, controller tiếp nhận request, `ValidationPipe` kiểm tra DTO và guard kiểm tra phiên/vai trò. Service giữ workflow, SLA và quyền trên từng ticket; provider truy cập Prisma thực hiện truy vấn và transaction. Module gom các thành phần theo nghiệp vụ. DTO của API tách khỏi model CSDL để kiểm soát trường đầu vào/đầu ra; OpenAPI mô tả hợp đồng cho frontend. [Cơ sở tổ chức NestJS](https://docs.nestjs.com/), [validation DTO](https://docs.nestjs.com/techniques/validation).

## Ví dụ một luồng cập nhật

Kỹ thuật viên hoàn tất ticket:

```mermaid
sequenceDiagram
    actor IT as Kỹ thuật viên
    participant UI as Frontend
    participant API as NestJS API
    participant RULE as Luật nghiệp vụ
    participant DB as PostgreSQL
    IT->>UI: Nhập kết quả và nguyên nhân
    UI->>API: Yêu cầu chuyển trạng thái + phiên bản ticket
    API->>RULE: Kiểm tra quyền, dữ liệu, trạng thái
    RULE->>DB: Đọc dữ liệu hiện tại
    alt Phiên bản hoặc quyền không hợp lệ
        API-->>UI: Báo lỗi/xung đột, không ghi đè
    else Hợp lệ
        RULE->>DB: Transaction: cập nhật ticket + SLA + lịch sử
        DB-->>RULE: Commit thành công
        API-->>UI: Trạng thái và dữ liệu mới
        UI-->>IT: Hiển thị kết quả lưu
    end
```

Transaction này được triển khai qua Prisma trên PostgreSQL. Kiểm tra phiên bản và cập nhật ticket phải có điều kiện nguyên tử trong transaction; không chỉ đọc phiên bản rồi ghi đè vô điều kiện. Lỗi ở một bước phải rollback các thay đổi nghiệp vụ liên quan. [Transaction của Prisma](https://www.prisma.io/docs/orm/fundamentals/transactions).

Nếu bổ sung email: tạo bản ghi outbox cùng transaction; tiến trình chuyển sự kiện đưa vào BullMQ sau commit và có thể thử lại. Worker cần cơ chế xử lý idempotent, retry/backoff và theo dõi lỗi; không mặc định hàng đợi bảo đảm gửi đúng một lần. Nếu kênh email không hỗ trợ idempotency, cần xử lý khả năng gửi lặp khi lỗi xảy ra sau lúc gửi nhưng trước lúc ghi nhận thành công. Không để gửi email thất bại làm mất cập nhật ticket, hoặc gửi email thành công trong khi transaction nghiệp vụ bị rollback.

## Dữ liệu khái niệm

| Thực thể | Nội dung chính | Ý nghĩa |
|---|---|---|
| User, Department | Hồ sơ, phòng ban, trạng thái tài khoản | Người gửi và nhân sự hỗ trợ |
| Role, UserRole | Vai trò và liên kết người dùng | Cho phép một người có nhiều vai trò |
| SupportTeam, TeamMember | Nhóm IT, thành viên, phạm vi dịch vụ | Quản lý hàng đợi và phạm vi quyền |
| Service | Tên, nhóm, biểu mẫu, đơn vị phụ trách | Danh mục dịch vụ người dùng có thể yêu cầu |
| Ticket | Mã, loại, tiêu đề, nội dung, trạng thái, ưu tiên, người gửi/người xử lý | Bản ghi trung tâm của yêu cầu |
| Comment | Nội dung, người tạo, thời điểm, public/internal | Tách phản hồi cho người dùng và ghi chú nội bộ |
| Attachment | Tên hiển thị, khóa storage, dung lượng, loại tệp, ticket | Quản lý minh chứng, quyền tải và vòng đời tệp |
| TicketEvent | Hành động, người thực hiện, thời điểm, trước/sau | Audit trail về thay đổi nghiệp vụ |
| SLAPolicyVersion | Đối tượng áp dụng, mục tiêu, lịch hỗ trợ, phiên bản | Giữ chính sách có lịch sử |
| TicketSLA | Snapshot chính sách áp dụng, các mốc và kết quả | Không để thay đổi cấu hình làm sai lịch sử ticket |
| SLAEvent | Start, pause, resume, stop, breach và lý do | Tính đúng thời gian và giải thích kết quả SLA |
| RootCause | Mã nguyên nhân, nhóm nguyên nhân, mô tả | Thống kê nhất quán, tránh mỗi người viết một cách |
| Feedback | Người đánh giá, điểm 1–5, nhận xét, thời điểm | Đánh giá chất lượng hỗ trợ |

Approval, Article/KnowledgeBase, Asset, Notification/Outbox là thực thể bổ sung theo phân hệ mở rộng. Mô hình cơ sở dữ liệu vật lý, kiểu khóa và index chi tiết sẽ được chốt ở bước thiết kế tiếp theo.

Sơ đồ quan hệ cốt lõi (lược bỏ bảng liên kết vai trò/nhóm để dễ đọc):

```mermaid
erDiagram
    DEPARTMENT ||--o{ USER : contains
    USER ||--o{ TICKET : requests
    USER o|--o{ TICKET : handles
    SUPPORT_TEAM o|--o{ TICKET : owns
    SERVICE ||--o{ TICKET : categorizes
    TICKET ||--o{ COMMENT : has
    USER ||--o{ COMMENT : writes
    TICKET ||--o{ ATTACHMENT : has
    TICKET ||--o{ TICKET_EVENT : records
    USER ||--o{ TICKET_EVENT : performs
    SLA_POLICY_VERSION ||--o{ TICKET_SLA : supplies
    TICKET ||--|{ TICKET_SLA : snapshots
    TICKET_SLA ||--o{ SLA_EVENT : measures
    ROOT_CAUSE o|--o{ TICKET : explains
    TICKET ||--o| FEEDBACK : receives
    USER ||--o{ FEEDBACK : submits
```

Quan hệ Ticket–TicketSLA cho phép giữ các phiên bản khi có thay đổi chính sách được phê duyệt; chỉ một snapshot hiệu lực ở một thời điểm. Feedback biểu diễn đánh giá hiệu lực; lịch sử chỉnh sửa vẫn được giữ trong audit/revision khi thiết kế chi tiết.

### Ràng buộc dữ liệu cần thiết

- Mã ticket duy nhất; email/tài khoản duy nhất theo quy định tổ chức.
- Người xử lý phải đang hoạt động và được cấp quyền trong phạm vi phù hợp.
- Mỗi trạng thái có tập trạng thái đích hợp lệ; kiểm tra tại backend.
- Không xóa cứng người dùng/dịch vụ đang được lịch sử tham chiếu; dùng trạng thái ngừng hoạt động.
- Chỉ người gửi được đánh giá, và chỉ sau khi có kết quả xử lý.
- Tệp, bình luận và lịch sử phải truy cập qua phạm vi ticket; ghi chú nội bộ không xuất hiện trong response người dùng.
- Lưu thời gian chuẩn UTC, hiển thị theo múi giờ tổ chức/người dùng; báo cáo và SLA phải ghi rõ lịch áp dụng.
- Dùng số phiên bản hoặc điều kiện cập nhật tương đương để chống ghi đè khi hai nhân viên cùng sửa.

## Định nghĩa báo cáo để tránh hiểu sai

Mỗi báo cáo cần công bố kỳ, múi giờ, bộ lọc và cách chọn tập dữ liệu. Không lấy cùng một tập “ticket tạo trong tháng” để đại diện cho mọi chỉ số.

| Chỉ số | Tập dữ liệu và cách tính đề xuất |
|---|---|
| Số yêu cầu mới | Ticket có `created_at` trong kỳ; tách Incident và Service Request |
| Số sự cố | Ticket loại Incident tạo trong kỳ; phân tích riêng nhóm dịch vụ/ưu tiên |
| Số hoàn tất | Ticket đang ở trạng thái đã xử lý/đóng, có lần xử lý cuối trong kỳ |
| Backlog tại thời điểm T | Mọi ticket còn mở ở T, kể cả ticket tạo trước đầu kỳ; muốn báo cáo quá khứ cần dựa lịch sử |
| Thời gian phản hồi trung bình | Tổng phút từ tiếp nhận đến phản hồi đầu tiên hợp lệ / số ticket đã có phản hồi trong tập đo; hiển thị riêng số chưa phản hồi |
| Thời gian xử lý trung bình | Tổng thời gian SLA xử lý thực dùng của các ticket hoàn tất / số ticket đó; loại các khoảng tạm dừng hợp lệ |
| Tỷ lệ đạt SLA | Ticket hoàn tất đáp ứng cả hai mục tiêu / tổng ticket hoàn tất đủ điều kiện; loại ticket hủy, không xóa vi phạm lịch sử |
| Điểm hài lòng | Tổng điểm / số đánh giá hợp lệ; luôn hiển thị số lượt đánh giá |
| CSAT % | Số đánh giá 4–5 sao / số đánh giá hợp lệ × 100%; phân biệt rõ với điểm trung bình 1–5 |
| Tỷ lệ được đánh giá | Ticket có đánh giá / ticket đủ điều kiện đánh giá trong cùng tập hoàn tất |
| Tỷ lệ mở lại | Ticket từng mở lại / ticket từng có kết quả xử lý trong tập theo dõi; công bố cách chốt tập |
| Nguyên nhân phổ biến | Nhóm theo mã RootCause của incident đã xử lý; có nhóm “chưa xác định”, không loại âm thầm |

Kỳ xử lý được xác định theo múi giờ báo cáo rồi quy đổi về UTC khi truy vấn. Với mẫu bằng 0, hiển thị “chưa có dữ liệu”, không hiển thị 0% như một kết luận chất lượng.

Thời gian xử lý theo SLA khác với thời gian lịch đầu-cuối. Có thể hiển thị cả hai để thấy khách hàng đã chờ bao lâu và đội IT đã sử dụng bao nhiêu thời gian trong lịch hỗ trợ.

## Xác thực, bảo mật và vận hành

Phương án ban đầu: đăng nhập qua backend, dùng session có thể thu hồi và cookie `HttpOnly`, `Secure`, `SameSite` phù hợp; frontend/API cùng origin. Hết hạn và đăng xuất phải vô hiệu hóa phiên trên server. Thiết kế cần thêm CSRF protection cho request thay đổi dữ liệu; cookie HttpOnly không tự ngăn mọi tấn công. [Căn cứ về quản lý phiên của OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html).

Khi tích hợp SSO, dùng identity provider hiện có và thư viện chuẩn; không tự viết giao thức xác thực. Local account cần hash mật khẩu bằng thư viện đã được kiểm chứng, ưu tiên Argon2id theo hướng dẫn OWASP, không lưu plaintext hoặc tự thiết kế thuật toán. Việc chọn thư viện Node.js, tham số hash và giới hạn tài nguyên sẽ được khóa trong thiết kế chi tiết. [Hướng dẫn lưu trữ mật khẩu của OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html).

Các yêu cầu gắn trực tiếp với dữ liệu ITSM:

- Kiểm tra RBAC và quyền đối tượng ở API, kể cả tải tệp và xuất báo cáo.
- Rate limit đăng nhập; log không chứa mật khẩu, token hoặc nội dung bí mật không cần thiết.
- Validation ở backend; truy vấn tham số hóa; không render trực tiếp HTML do người dùng gửi.
- Tệp có giới hạn kích thước/loại, kiểm tra nội dung và cơ chế quét phù hợp trước khi dùng nội bộ thực tế.
- Lịch sử thay đổi chỉ cho phép bổ sung theo quyền; quy định lưu trữ và truy cập audit.
- Sao lưu CSDL và tệp đồng bộ; thử phục hồi, không chỉ kiểm tra file backup tồn tại.
- Biến bí mật nằm trong môi trường/secret store; repository chỉ lưu tài liệu hoặc cấu hình mẫu không có bí mật.

Đây là các yêu cầu thiết kế, không phải tuyên bố hệ thống đã được kiểm thử bảo mật.

## Mở rộng và các điểm cần đo

Giai đoạn đầu phân trang/tìm kiếm trên server, thêm index theo truy vấn thực tế như trạng thái, người xử lý, ngày tạo. Không tải toàn bộ ticket về trình duyệt để lọc.

Khi dữ liệu tăng, cần đo thời gian truy vấn, thời gian phản hồi p95, lỗi API, kích thước tệp và tải worker. Mục tiêu tải/SLO sẽ được chốt sau khảo sát; chưa đưa ra số người dùng hoặc cam kết uptime khi chưa có thiết kế hạ tầng.

Nếu một module trở thành điểm nghẽn, tối ưu truy vấn và xử lý nền trước; chỉ tách service khi lợi ích vận hành hoặc tổ chức đủ rõ. Phương án triển khai sản xuất còn phụ thuộc mạng nội bộ, TLS, backup, SSO và trách nhiệm vận hành của tổ chức.
