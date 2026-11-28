# Hệ thống thông tin quản lý dịch vụ CNTT — ITSM

**Tên đề tài:** Phân tích, thiết kế và đề xuất xây dựng hệ thống thông tin quản lý yêu cầu hỗ trợ kỹ thuật và dịch vụ CNTT trong tổ chức.

**Trạng thái: đã triển khai các chức năng MVP trên nhánh `HoangGia`.** Chạy local/demo theo [hướng dẫn từng bước](docs/07-huong-dan-chay-du-an.md); xem [kết quả nghiệm thu và giới hạn](docs/08-van-hanh-va-nghiem-thu.md) và [kế hoạch triển khai](docs/06-ke-hoach-trien-khai.md). Chưa triển khai production hoặc pilot với người dùng thật.

Ngày cập nhật: **28/11/2026**.

> **Dành cho AI và lập trình viên:** trước khi tạo hoặc sửa code, phải đọc và tuân thủ [quy ước cấu trúc dự án và luật viết code](#project-rules) trong README này. Triển khai tuần tự từng chức năng và commit riêng trên `HoangGia`.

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

## Chức năng MVP đã triển khai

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

<a id="project-rules"></a>

## Quy ước cấu trúc dự án và luật viết code

### 1. Phạm vi áp dụng

Các quy tắc dưới đây áp dụng cho toàn bộ code do AI hoặc lập trình viên tạo mới, sửa đổi và review trong repository này. Code hiện tại tuân theo monorepo bên dưới; các thư mục mở rộng chỉ được tạo khi có file phục vụ chức năng tương ứng. `DESIGN.md` ghi quy ước giao diện đang dùng.

- Dùng **monorepo với npm workspaces**: FE ở `apps/web`, BE ở `apps/api`; backend giữ kiến trúc modular monolith. Cách tổ chức này giúp quản lý FE/BE và thay đổi hợp đồng API trong cùng repository. [Cơ chế npm workspaces](https://docs.npmjs.com/cli/using-npm/workspaces/).
- Giữ stack đã chọn: React + TypeScript + Vite + Ant Design; NestJS + TypeScript trên Node.js; Prisma + PostgreSQL. Đổi stack hoặc thêm dịch vụ hạ tầng phải xuất phát từ yêu cầu đã thống nhất.
- `package.json` gốc khai báo `private: true` và `workspaces: ["apps/*"]`. Dùng **một `package-lock.json` ở gốc**, cài dependency từ gốc và khai báo dependency vào đúng workspace sử dụng nó.
- Quy tắc trong README là chuẩn chung của dự án. Khi yêu cầu mới làm thay đổi cấu trúc, cập nhật mục này cùng thay đổi liên quan để tài liệu và code thống nhất.

### 2. Cây thư mục chuẩn

```text
QuanTri_HTTT/
├── apps/
│   ├── web/                         # React + Vite
│   │   ├── public/                  # Tài nguyên công khai, không chứa tệp ticket
│   │   ├── src/
│   │   │   ├── app/                 # Router, providers, layout toàn ứng dụng
│   │   │   ├── features/            # Mỗi nghiệp vụ một thư mục
│   │   │   ├── shared/
│   │   │   │   ├── api/             # HTTP client và kiểu API sinh từ OpenAPI
│   │   │   │   ├── ui/              # Component dùng chung giữa các feature
│   │   │   │   ├── lib/             # Hàm tiện ích không gắn nghiệp vụ riêng
│   │   │   │   └── config/          # Cấu hình công khai của FE
│   │   │   ├── test/                # Thiết lập test và helper dùng chung
│   │   │   └── main.tsx
│   │   ├── index.html
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── vite.config.ts
│   └── api/                         # NestJS modular monolith
│       ├── src/
│       │   ├── config/              # Đọc và kiểm tra cấu hình môi trường
│       │   ├── common/              # Filter, pipe, decorator dùng chung
│       │   ├── database/            # Nest module và provider quản lý Prisma
│       │   ├── modules/             # Module nghiệp vụ
│       │   ├── app.module.ts
│       │   └── main.ts
│       ├── prisma/                  # Schema, migration, seed theo phiên bản đã chốt
│       ├── test/
│       │   ├── integration/         # Kiểm thử tích hợp PostgreSQL
│       │   └── api/                 # Kiểm thử HTTP bằng Supertest
│       ├── package.json
│       ├── tsconfig.json
│       └── nest-cli.json
├── tests/
│   └── e2e/                         # Playwright kiểm thử luồng FE + BE
├── infra/
│   ├── docker/                      # Dockerfile, cấu hình Compose
│   └── nginx/                       # Reverse proxy và phân phối FE
├── docs/                            # Phân tích, thiết kế, hướng dẫn vận hành
├── scripts/                         # Công cụ phát triển, sinh hợp đồng API
├── .github/workflows/               # CI cho push và pull request
├── .env.example                     # Tên biến và giá trị mẫu không chứa bí mật
├── .gitignore
├── package.json                     # Workspaces và các lệnh điều phối
├── package-lock.json
├── tsconfig.base.json               # Quy tắc TypeScript chung
├── eslint.config.mjs                # Lint và kiểm soát ranh giới import
├── .prettierrc.json                 # Format code thống nhất
├── playwright.config.ts
└── README.md
```

Cấu hình riêng của Prisma, Jest và Vitest đặt trong workspace tương ứng theo bộ phiên bản được chốt. Tệp runtime như upload, log, backup và dữ liệu PostgreSQL nằm ở volume/storage; không nằm trong mã nguồn hoặc `public/` của FE.

### 3. Frontend: tổ chức theo feature

Các feature dự kiến gồm `auth`, `tickets`, `service-catalog`, `sla`, `reports`, `feedback`, `admin`. Chỉ mở feature khi triển khai phần nghiệp vụ tương ứng; màn hình quản trị tài khoản/danh mục có thể thuộc `admin`.

Ví dụ một feature:

```text
apps/web/src/features/tickets/
├── api/
│   └── tickets.api.ts               # Endpoint của ticket, dùng HTTP client chung
├── components/
│   ├── TicketForm.tsx
│   └── TicketForm.test.tsx
├── hooks/
│   └── useTickets.ts                # TanStack Query, query key và mutation
├── pages/
│   ├── TicketListPage.tsx
│   └── TicketDetailPage.tsx
├── types/
│   └── ticket-view.types.ts         # Kiểu phục vụ UI, không sao chép model DB
└── index.ts                        # Chỉ export những thành phần cần dùng bên ngoài
```

- `app/` lắp ghép router, provider, layout và các feature. Component/page gọi hook hoặc lớp API của feature; mọi HTTP request dùng client chung tại `shared/api/` để thống nhất cookie, CSRF và xử lý lỗi.
- TanStack Query quản lý dữ liệu server; Ant Design Form quản lý form. State giao diện đơn giản đặt gần component sử dụng.
- Code chỉ một feature dùng thì giữ trong feature đó. Chuyển sang `shared/` khi có nhu cầu dùng chung rõ ràng và không phụ thuộc nghiệp vụ riêng.
- Hướng import: `app → features → shared`. `shared` không import `features` hoặc `app`; các feature không import nội bộ của nhau. Luồng phối hợp nhiều feature được lắp ghép ở `app` qua export công khai của từng feature.
- Phân quyền hiển thị chỉ hỗ trợ giao diện. Quyền truy cập ticket, chuyển trạng thái và kết quả SLA cuối cùng phải do backend quyết định.

### 4. Backend: tổ chức theo module nghiệp vụ

Các module dự kiến gồm `auth`, `users`, `organization`, `service-catalog`, `tickets`, `sla`, `feedback`, `reports`. `organization` quản lý phòng ban/nhóm IT; bình luận, tệp đính kèm và lịch sử ticket nằm trong module `tickets` ở bản đầu. Tránh tạo hai nơi cùng sở hữu một nghiệp vụ.

Ví dụ một module:

```text
apps/api/src/modules/tickets/
├── dto/
│   ├── create-ticket.dto.ts
│   ├── update-ticket.dto.ts
│   └── ticket-response.dto.ts
├── policies/
│   └── ticket-access.policy.ts      # Quyền trên từng ticket
├── tickets.controller.ts
├── tickets.service.ts
├── tickets.service.spec.ts
├── tickets.repository.ts
└── tickets.module.ts
```

- **Controller:** nhận request đã qua guard/validation, gọi service và trả response DTO. Không đặt truy vấn Prisma hoặc toàn bộ luật nghiệp vụ trong controller.
- **Service:** điều phối use case, workflow, quyền theo đối tượng và transaction. Rule tính toán phức tạp có thể tách vào `domain/` hoặc `policies/` trong chính module để kiểm thử độc lập.
- **Repository:** tập trung truy vấn Prisma cho dữ liệu module sở hữu; nhận transaction context từ service khi thao tác nhiều bước phải nguyên tử. `database/` quản lý provider Prisma và vòng đời kết nối dùng chung.
- **DTO:** định nghĩa đầu vào/đầu ra của API; validation lúc chạy và OpenAPI phải khớp DTO. Model Prisma dùng nội bộ lớp dữ liệu, không trả thẳng cho FE.
- **Module:** đăng ký controller/provider và chỉ export provider được công bố để dùng chung, như service hoặc guard. Module khác gọi service được export, không truy cập repository hoặc bảng của module sở hữu để bỏ qua rule nghiệp vụ. Truy vấn báo cáo chỉ đọc được phép tổng hợp nhiều bảng trong repository của `reports`, vẫn phải lọc theo quyền.
- Giữ hướng phụ thuộc không vòng: các module có thể dùng `common`, `config`, `database`; các lớp dùng chung này không import ngược module nghiệp vụ. Guard xác thực thuộc `auth`; chính sách chỉ liên quan ticket thuộc `tickets`.
- Khi bổ sung BullMQ, đặt processor trong module sở hữu tác vụ; worker gọi lại service nghiệp vụ. Tách bootstrap/tiến trình worker khi cần, không nhân bản rule SLA hoặc workflow.

### 5. Đặt tên, import và format

- Tên thư mục và file nghiệp vụ dùng tiếng Anh, `kebab-case`: `service-catalog`, `create-ticket.dto.ts`. React component/page dùng `PascalCase.tsx`; custom hook dùng `useXxx.ts`.
- Class, interface và type dùng `PascalCase`; biến/hàm dùng `camelCase`; hằng số cấu hình bất biến dùng `UPPER_SNAKE_CASE`. Nội dung giao diện và thông báo cho người dùng dùng tiếng Việt.
- TypeScript bật `strict`; xử lý dữ liệu chưa biết bằng `unknown` và validation. Không dùng `any`, `@ts-ignore` hoặc tắt lint để che lỗi; ngoại lệ kỹ thuật phải cục bộ và có lý do.
- Mỗi app dùng alias `@/` trỏ tới `src/` của chính app, cấu hình đồng bộ cho TypeScript, build và test runner. FE và BE giao tiếp qua API; không import mã nguồn xuyên `apps/web` và `apps/api`.
- Dùng ESLint và Prettier chung; `scripts/eslint-boundaries.mjs` kiểm tra alias/import tương đối, ranh giới app, feature/shared và repository giữa các module. Comment giải thích lý do hoặc rule nghiệp vụ khó thấy, không lặp lại dòng code.

### 6. Hợp đồng API, dữ liệu và cấu hình

- Request/response DTO ở backend là nguồn mô tả hợp đồng. Xuất OpenAPI và sinh kiểu API cho FE vào `apps/web/src/shared/api/generated/`; không sửa tay file sinh tự động. Công cụ sinh và phiên bản được chốt khi triển khai; kiểm tra thay đổi hợp đồng trong CI.
- Đổi trạng thái ticket, cập nhật SLA và ghi lịch sử phải cùng transaction; các repository tham gia phải dùng cùng transaction context. Quy tắc quyền, lịch làm việc và SLA tuân theo [tài liệu nghiệp vụ](docs/01-tong-quan-va-nghiep-vu.md) và [thiết kế dữ liệu](docs/03-kien-truc-va-du-lieu.md).
- Mọi thay đổi cấu trúc CSDL cần migration có phiên bản; không sửa migration đã áp dụng trên môi trường dùng chung. Seed chỉ chứa dữ liệu mẫu an toàn; test tích hợp dùng PostgreSQL dành riêng cho test.
- BE đọc cấu hình qua `config/` và kiểm tra biến bắt buộc lúc khởi động; tránh đọc `process.env` rải rác trong nghiệp vụ. Biến đưa vào bundle FE được xem là công khai. `.env.example` chỉ ghi tên biến, mô tả/giá trị mẫu; secret thực tế không được commit.
- Giữ phương án session/cookie và CSRF đã mô tả trong thiết kế. Log có mã truy vết nhưng không chứa mật khẩu, session token hoặc nội dung nhạy cảm không cần thiết.

### 7. Quy ước kiểm thử và lệnh dự án

- Unit test BE đặt cạnh code với hậu tố `.spec.ts`; test component/hook FE dùng `.test.tsx` hoặc `.test.ts`. Test tích hợp PostgreSQL nằm trong `apps/api/test/integration`; test HTTP dùng Supertest nằm trong `apps/api/test/api`; Playwright nằm trong `tests/e2e`.
- Các file setup/fixture dùng chung đặt tại thư mục test tương ứng. Mock dùng cho unit test; kiểm thử transaction, ràng buộc và đồng thời phải dùng PostgreSQL thử nghiệm.
- Khi tạo workspace, khai báo các script gốc thống nhất: `dev:web`, `dev:api`, `lint`, `format:check`, `typecheck`, `test`, `test:integration`, `test:api`, `test:e2e`, `build`, `api:generate`. Script gốc điều phối workspace tương ứng; `test` chạy unit/component test, các suite cần DB hoặc trình duyệt tách riêng.
- Node.js/npm và dependency phải được khóa phiên bản tương thích; CI cài bằng `npm ci` sau khi đã có lockfile. Các script bắt buộc phải thất bại khi kiểm tra lỗi; không dùng lệnh giả hoặc bỏ qua lỗi để tạo kết quả đạt.

Các script trên đã có. Chuẩn bị Node.js 24.x, PostgreSQL 18 và `.env`, rồi chạy từ gốc:

```powershell
npm ci
npm run db:generate
npm run db:migrate
npm run db:seed
```

Sau đó chạy `npm run dev:api` và `npm run dev:web` ở hai terminal; mở `http://localhost:5173`. `SEED_PASSWORD` do bạn đặt, không có mật khẩu mặc định. Hướng dẫn [Docker, cấu hình DB, tài khoản và kiểm thử từng bước](docs/07-huong-dan-chay-du-an.md) giải thích đầy đủ các điều kiện trước khi chạy.

### 8. Checklist bắt buộc cho AI trước khi bàn giao code

1. Đọc README và tài liệu nghiệp vụ/kiến trúc liên quan; xác định phần được yêu cầu triển khai.
2. Xác định feature/module sở hữu thay đổi, tìm code sẵn có để tái sử dụng và đặt file đúng cây thư mục chuẩn.
3. Giữ ranh giới import, phân lớp và stack; không tạo thêm cấu trúc song song cho cùng chức năng.
4. Khi thay đổi API/CSDL/cấu hình, cập nhật đồng bộ DTO, OpenAPI/kiểu FE, migration, `.env.example` và tài liệu có liên quan.
5. Với thay đổi hành vi nghiệp vụ, bổ sung hoặc sửa test phù hợp; đặc biệt kiểm tra quyền, trạng thái, SLA và transaction bị ảnh hưởng. Chỉnh tài liệu thuần túy chỉ cần kiểm tra nội dung, liên kết và diff.
6. Chạy lint, format check, typecheck, test và build phù hợp với code đã thay đổi; chạy suite tích hợp/API/E2E khi luồng tương ứng bị ảnh hưởng. Nêu rõ kiểm tra nào chưa chạy và lý do.
7. Review diff để bảo đảm chỉ có file thuộc phạm vi, không có secret, dữ liệu thật hoặc build artifact; báo các phần đã đổi và kết quả kiểm tra thực tế.

## Đọc tài liệu theo thứ tự

1. [Tổng quan, vai trò, chức năng, quy trình và SLA](docs/01-tong-quan-va-nghiep-vu.md).
2. [Công nghệ FE/BE, lý do chọn, đánh đổi và phương án thay thế](docs/02-de-xuat-cong-nghe.md).
3. [Kiến trúc, dữ liệu khái niệm, bảo mật và chỉ số báo cáo](docs/03-kien-truc-va-du-lieu.md).
4. [Lộ trình dự kiến và tiêu chí nghiệm thu](docs/04-lo-trinh-va-nghiem-thu.md).
5. [Nguồn tham khảo](docs/05-nguon-tham-khao.md).
6. [Kế hoạch và tiến độ triển khai](docs/06-ke-hoach-trien-khai.md).
7. [Hướng dẫn chạy dự án từng bước](docs/07-huong-dan-chay-du-an.md).
8. [Vận hành, backup/restore và bằng chứng nghiệm thu](docs/08-van-hanh-va-nghiem-thu.md).

## Những thông tin cần làm rõ trước vận hành thật

- Quy mô người dùng, số người IT và số yêu cầu/ngày.
- Năng lực công nghệ hiện có của đội phát triển và vận hành.
- Hỗ trợ theo giờ hành chính hay 24/7; múi giờ, ngày nghỉ và cách xử lý P1 ngoài giờ.
- Dịch vụ nào cần phê duyệt; ai là người phê duyệt; kênh phê duyệt hiện có.
- Cần tích hợp tài khoản tổ chức, email, tài sản, phần mềm nội bộ nào.
- Hạ tầng đích, chính sách dữ liệu, thời hạn lưu trữ và yêu cầu sao lưu.

MVP dùng các giả định được ghi trong kế hoạch triển khai: SLA 24/7, phạm vi theo người gửi/nhóm, storage local và một API instance. Các thông tin trên cần được xác nhận trước khi triển khai cho tổ chức; chưa có cam kết mức dịch vụ production.
