# Hướng dẫn chạy dự án ITSM từng bước

Áp dụng cho nhánh **`HoangGia`**, bản MVP ngày **28/11/2026**. Frontend React/TypeScript, backend NestJS/TypeScript trên Node.js, PostgreSQL/Prisma. Không cần Python hoặc Redis.

Chọn **cách A** nếu muốn chạy thử bằng Docker. Chọn **cách B** nếu muốn sửa code, có dữ liệu mẫu và chạy kiểm thử. Các lệnh PowerShell bên dưới chạy từ **gốc repository**; giữ terminal ở thư mục chứa `package.json` và `README.md`. Mỗi lệnh phải thành công trước khi sang bước tiếp theo.

## 1. Lấy đúng mã nguồn

Cài [Git](https://git-scm.com/downloads), sau đó mở PowerShell:

```powershell
git clone --branch HoangGia https://github.com/keithtaki/QuanTri_HTTT.git
cd QuanTri_HTTT
git branch --show-current
```

Kết quả cuối phải là `HoangGia`. Nếu đã có checkout, kiểm tra `git status` và giữ lại thay đổi đang làm trước khi chuyển nhánh; không clone chồng lên thư mục cũ.

## 2. Cách A — chạy bằng Docker

### A1. Chuẩn bị Docker

Cài [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/), bật Docker Desktop và dùng Linux containers. Cách này không yêu cầu cài Node.js hoặc PostgreSQL trên máy host.

```powershell
docker version
docker compose version
```

`docker version` phải trả cả Client và Server. Máy cần truy cập registry để tải image và npm package lần đầu.

### A2. Tạo cấu hình riêng

```powershell
Copy-Item infra/docker/.env.example .env.docker
$itsmDbPassword = [guid]::NewGuid().ToString('N')
(Get-Content -Raw .env.docker).Replace('POSTGRES_PASSWORD=', 'POSTGRES_PASSWORD=' + $itsmDbPassword) | Set-Content -Encoding utf8 .env.docker
Remove-Variable itsmDbPassword
```

`.env.docker` được Git bỏ qua. Giữ file này để khởi động lại đúng database. Mật khẩu nên chỉ gồm chữ/số vì Compose đặt nó trong URL kết nối. Nếu cổng 8080 đã dùng, sửa đồng thời `WEB_PORT` và cổng trong `APP_ORIGIN`, ví dụ 8088 và `http://localhost:8088`.

Không chạy lại bước tạo mật khẩu sau khi đã có dữ liệu: thay mật khẩu trong file không tự thay mật khẩu PostgreSQL trong volume cũ. File `.env` của cách B không thay cho `.env.docker`; luôn truyền đúng `--env-file`.

### A3. Build và khởi động

```powershell
docker compose --env-file .env.docker -f infra/docker/compose.yml up -d --build
docker compose --env-file .env.docker -f infra/docker/compose.yml ps -a
Invoke-RestMethod http://localhost:8080/api/health
```

Mong đợi: `db` và `api` healthy, `web` đang chạy, `migrate` kết thúc với mã 0; health trả `status: ok`. Compose tự áp dụng migration trước khi API khởi động. PostgreSQL và tệp nằm trong volume riêng; chỉ web được mở trên localhost.

### A4. Tạo quản trị viên đầu tiên

Không có tài khoản/mật khẩu mặc định trong image. Nhập thông tin của bạn; mật khẩu từ 12 ký tự:

```powershell
$env:ADMIN_EMAIL = Read-Host 'Email quản trị'
$env:ADMIN_NAME = Read-Host 'Tên hiển thị'
$itsmAdminSecret = Read-Host 'Mật khẩu (từ 12 ký tự)' -AsSecureString
$env:ADMIN_PASSWORD = [Net.NetworkCredential]::new('', $itsmAdminSecret).Password
try {
  docker compose --env-file .env.docker -f infra/docker/compose.yml exec -T -e ADMIN_EMAIL -e ADMIN_NAME -e ADMIN_PASSWORD api node /app/scripts/create-admin.mjs
} finally {
  Remove-Item Env:ADMIN_PASSWORD
  Remove-Variable itsmAdminSecret
}
```

Mong đợi: `Đã tạo tài khoản quản trị`. Script chỉ tạo tài khoản mới; nếu email đã tồn tại sẽ báo lỗi, không tự thay mật khẩu hoặc nâng quyền tài khoản cũ.

### A5. Mở ứng dụng và chuẩn bị danh mục

Mở [http://localhost:8080](http://localhost:8080), đăng nhập bằng tài khoản vừa tạo. Vào **Quản trị**, thực hiện theo thứ tự:

1. Tạo phòng ban.
2. Tạo nhóm IT.
3. Tạo tài khoản người dùng, kỹ thuật viên và quản lý. Chọn Người dùng (`USER`) cho người gửi, Kỹ thuật viên (`TECHNICIAN`) cho IT xử lý, Quản lý IT (`MANAGER`) cho quản lý báo cáo. Trong form tài khoản, chọn **Nhóm IT phụ trách** cho cả kỹ thuật viên lẫn quản lý. Một tài khoản có thể có nhiều role.
4. Tạo dịch vụ và gắn dịch vụ với nhóm chịu trách nhiệm.
5. Tạo nguyên nhân để kỹ thuật viên hoàn tất Incident.
6. Nếu cần, vào **Chính sách SLA** để tạo phiên bản. Khi chưa cấu hình, hệ thống dùng chính sách mặc định 24/7 theo P1–P4.

ADMIN quản trị cấu hình, không tự có quyền đọc ticket của người khác. MANAGER cần thuộc nhóm có ticket mới xem được báo cáo nhóm đó. Xem [luồng chạy thử](#4-chạy-thử-một-yêu-cầu-từ-đầu-đến-cuối).

### A6. Dừng, chạy lại và xem log

```powershell
docker compose --env-file .env.docker -f infra/docker/compose.yml stop
docker compose --env-file .env.docker -f infra/docker/compose.yml start
docker compose --env-file .env.docker -f infra/docker/compose.yml logs --tail 100 api
```

Dữ liệu được giữ khi stop/start. `down` cũng giữ named volumes nếu không truyền `-v`; **không dùng `down -v` với dữ liệu cần giữ**. Sau khi lấy code mới, sao lưu rồi dùng lại lệnh `up -d --build` ở A3 để build và chạy migration mới.

Compose đi kèm là bản local/demo qua HTTP. Để vận hành thật cần cấu hình HTTPS, domain, backup và các điều kiện trong [tài liệu vận hành](08-van-hanh-va-nghiem-thu.md); chỉ đổi `NODE_ENV=production` không tạo được HTTPS.

## 3. Cách B — chạy để phát triển

### B1. Cài công cụ

- [Node.js 24.x](https://nodejs.org/en/download) và npm 11.x; phiên bản kiểm thử trên Windows là Node 24.18.0, npm 11.16.0.
- [PostgreSQL 18](https://www.postgresql.org/download/), gồm `psql`, `pg_dump`, `pg_restore`, `createdb`, `dropdb`.
- Git và trình duyệt. Playwright cài riêng ở bước kiểm thử.

```powershell
node --version
npm --version
& 'C:\Program Files\PostgreSQL\18\bin\psql.exe' --version
```

Nếu dùng Linux/macOS hoặc đã thêm PostgreSQL vào PATH, dùng `psql` thay cho đường dẫn `.exe`.

### B2. Tạo user và hai database

Đăng nhập PostgreSQL bằng tài khoản quản trị được đặt lúc cài:

```powershell
& 'C:\Program Files\PostgreSQL\18\bin\psql.exe' -h localhost -U postgres -d postgres
```

Trong cửa sổ `psql`, thực hiện:

```text
CREATE ROLE itsm LOGIN CREATEDB;
\password itsm
CREATE DATABASE itsm OWNER itsm;
CREATE DATABASE itsm_test OWNER itsm;
\q
```

`\password` yêu cầu nhập mật khẩu hai lần. `CREATEDB` phục vụ kiểm thử restore trên máy phát triển; không phải yêu cầu quyền cho tài khoản API production. Nếu user/database đã tồn tại, dùng tài khoản đang có, không xóa database để chạy lại hướng dẫn.

### B3. Cấu hình môi trường

```powershell
Copy-Item .env.example .env
```

Mở `.env` trong editor và chỉnh:

```dotenv
NODE_ENV=development
DATABASE_URL=postgresql://itsm:MAT_KHAU_DB@127.0.0.1:5432/itsm?schema=public
TEST_DATABASE_URL=postgresql://itsm:MAT_KHAU_DB@127.0.0.1:5432/itsm_test?schema=public
HOST=127.0.0.1
PORT=3001
APP_ORIGIN=http://localhost:5173
TRUST_PROXY_HOPS=0
SESSION_HOURS=8
UPLOAD_DIR=.data/uploads
SEED_PASSWORD=MAT_KHAU_DEMO_TU_12_KY_TU
```

Thay các chữ viết hoa chỉ mật khẩu bằng giá trị của bạn. URL-encode ký tự đặc biệt trong mật khẩu URL (`@`, `:`, `/`, `#`, `%`); dùng mật khẩu ngẫu nhiên chữ/số giúp tránh lỗi cấu hình khi chạy thử. Nếu PostgreSQL ở cổng khác, sửa cả hai URL.

`UPLOAD_DIR` tương đối với **gốc repository**, hoặc dùng đường dẫn tuyệt đối. `TEST_DATABASE_URL` phải khác database phát triển và tên phải kết thúc bằng `_test`. Không dùng database production để chạy test. File `.env` không được commit.

### B4. Cài dependency và tạo cấu trúc database

```powershell
npm ci
npm run db:generate
npm run db:migrate
npm run db:seed
```

Mong đợi: Prisma Client được sinh, 6 migration hiện tại được áp dụng (hoặc báo không còn migration chờ), seed hoàn tất. Chỉ cài từ gốc, dùng một `package-lock.json`; không cài thêm lockfile ở `apps/web`/`apps/api`.

Seed tạo các tài khoản sau, cùng mật khẩu bạn đặt ở `SEED_PASSWORD`:

- `admin@itsm.local`: quản trị tài khoản/danh mục/SLA, có role USER và ADMIN.
- `manager@itsm.local`: quản lý và kỹ thuật viên, thuộc nhóm IT Helpdesk.
- `tech@itsm.local`: kỹ thuật viên, thuộc nhóm IT Helpdesk.
- `user@itsm.local`: người gửi yêu cầu.

Seed có phòng ban, nhóm, dịch vụ và nguyên nhân; không sinh ticket giả. Chạy lại seed không đổi mật khẩu tài khoản đã có. Chỉ dùng seed cho môi trường phát triển; production bị chặn.

### B5. Chạy backend và frontend

Terminal thứ nhất, ở gốc repository:

```powershell
npm run dev:api
```

Terminal thứ hai, cũng ở gốc repository:

```powershell
npm run dev:web
```

Backend lắng nghe `127.0.0.1:3001`; Vite ở `http://localhost:5173` và proxy `/api` đến backend. Giữ hai terminal chạy. Dùng **localhost** đúng như `APP_ORIGIN`; không trộn với `127.0.0.1` trên trình duyệt.

### B6. Kiểm tra kết nối và đăng nhập

```powershell
Invoke-RestMethod http://localhost:3001/api/health
Invoke-RestMethod http://localhost:5173/api/health
```

Cả hai trả `status: ok`. Mở [ứng dụng](http://localhost:5173), đăng nhập với tài khoản seed. [Swagger](http://localhost:3001/api/docs) chỉ bật ngoài production; hợp đồng tĩnh ở `docs/api/openapi.json`.

Để dừng, nhấn `Ctrl+C` ở từng terminal. Dữ liệu PostgreSQL và `.data/uploads` vẫn được giữ.

## 4. Chạy thử một yêu cầu từ đầu đến cuối

Nên dùng các cửa sổ/profile trình duyệt riêng cho từng role, hoặc đăng xuất trước khi đổi tài khoản:

1. **USER:** vào Yêu cầu hỗ trợ → Gửi yêu cầu; chọn dịch vụ, loại Sự cố, nhập tiêu đề/nội dung, ảnh hưởng và khẩn cấp. Ghi lại mã `IT-xxxxx`.
2. **TECHNICIAN:** mở ticket thuộc nhóm → Tiếp nhận → Tự nhận xử lý → Bắt đầu / tiếp tục xử lý. **MANAGER** có thể phân công cho kỹ thuật viên hợp lệ trong nhóm.
3. **TECHNICIAN:** gửi phản hồi công khai để ghi nhận SLA phản hồi đầu tiên; ghi chú nội bộ chỉ đội IT trong phạm vi được đọc.
4. **TECHNICIAN:** chọn Yêu cầu bổ sung, nhập câu hỏi. Chỉ SLA xử lý tạm dừng; không tự xóa vi phạm cũ.
5. **USER:** mở ticket, trả lời và tải minh chứng. Trạng thái quay về Đang xử lý. Tệp hỗ trợ PNG/JPG/PDF/TXT, tối đa 5 MB/tệp, 10 tệp/ticket.
6. **TECHNICIAN:** Hoàn tất xử lý, chọn nguyên nhân và nhập kết quả cho Incident.
7. **USER:** nếu chưa khắc phục, Mở lại yêu cầu kèm lý do; IT xử lý tiếp. Nếu đã khắc phục, Xác nhận đã khắc phục để đóng ticket và chấm 1–5 sao. Ticket đã đóng không mở lại trong MVP.
8. **MANAGER:** vào Báo cáo dịch vụ, chọn khoảng ngày chứa ticket; kiểm tra khối lượng, SLA, thời gian, nguyên nhân, CSAT và xuất CSV. Backlog là số đang mở **hiện tại**, gồm ticket tạo trước kỳ.
9. **ADMIN:** thử URL ticket của người khác: phải bị từ chối nếu tài khoản không có quyền người gửi hoặc quyền IT theo nhóm.

## 5. Chạy kiểm thử và build

Chuẩn bị `.env` theo B3, sau đó chạy tuần tự:

```powershell
npm run db:test
npm run lint
npm run format:check
npm run typecheck
npm test
npm run test:integration
npm run test:api
npm run build
npm run api:generate
npx playwright install chromium
npm run test:e2e
npm audit --audit-level=moderate
```

Trên Linux mới cài, dùng `npx playwright install --with-deps chromium`. E2E tự bật API 5301/web 5300, dùng database test và dữ liệu riêng, dọn dữ liệu của nó sau test. Đảm bảo hai cổng này đang trống. Build backend trước E2E/sinh OpenAPI vì các lệnh này đọc `apps/api/dist`.

`npm test` chạy unit/component; `test:integration` kiểm tra transaction thật; `test:api` kiểm tra HTTP/role/nghiệp vụ trên PostgreSQL; `test:e2e` kiểm tra luồng trình duyệt. `api:generate` có thể sửa hai file sinh tự động; xem diff và commit cùng thay đổi API, không sửa tay chúng.

Build tạo `apps/api/dist` và `apps/web/dist`. FE là tài nguyên tĩnh cần server có SPA fallback và reverse proxy `/api`; không mở `dist/index.html` bằng cách nhấp đúp. Dùng Docker ở cách A để chạy bản build hoàn chỉnh.

## 6. Sao lưu và khôi phục

Hướng dẫn đầy đủ, gồm lệnh sao lưu local, khôi phục vào database mới, kiểm tra checksum và lưu volume Docker, nằm trong [vận hành và nghiệm thu](08-van-hanh-va-nghiem-thu.md#sao-lưu-và-khôi-phục).

Kiểm tra tự động trên database test (cần PostgreSQL CLI 18 và quyền CREATEDB, không chạy cùng các suite đang ghi DB):

```powershell
node scripts/run-env.mjs --test node scripts/verify-restore.mjs
```

Mong đợi: `PASS: PostgreSQL dump/restore...`. Script tạo database `itsm_restore_<uuid>` riêng để đối chiếu, rồi xóa đúng database kiểm tra đó; bằng chứng nằm trong `.data/restore-check-<uuid>/verification.json`.

## 7. Lỗi thường gặp

- **Docker không kết nối daemon:** mở Docker Desktop, chờ Server xuất hiện trong `docker version`, kiểm tra Linux containers.
- **`ECONNRESET` lúc tải package/image:** kiểm tra mạng/proxy rồi chạy lại cùng lệnh; không đổi lockfile để né lỗi tải.
- **Prisma `P1001`/connection refused:** PostgreSQL chưa chạy, sai host/cổng, hoặc container DB chưa healthy. Kiểm tra đúng `DATABASE_URL`/`TEST_DATABASE_URL`.
- **Prisma `P1000`:** sai user/mật khẩu; kiểm tra ký tự đặc biệt đã URL-encode. Với Docker có volume cũ, giữ mật khẩu tương ứng volume đó.
- **Thiếu Prisma Client/bảng:** chạy `npm run db:generate`, rồi `npm run db:migrate`; với test chạy `npm run db:test`.
- **403 khi đăng nhập/gửi:** mở đúng origin; APP_ORIGIN phải khớp scheme/host/port. Đăng nhập lại để nhận session/CSRF mới. Không tắt guard để xử lý lỗi.
- **Không thấy dịch vụ/ticket/báo cáo:** kiểm tra dịch vụ đang hoạt động, nhóm có thành viên và role phù hợp. ADMIN không thay cho TECHNICIAN/MANAGER.
- **409 khi thao tác:** người khác vừa cập nhật ticket; tải lại để xem phiên bản mới rồi quyết định thao tác lại.
- **Login seed không đúng mật khẩu mới:** seed không reset mật khẩu đã có; quản trị viên đặt lại trong màn hình Quản trị.
- **Cổng đang dùng:** dừng tiến trình của bạn đang chiếm cổng; nếu đổi cổng API dev, sửa `PORT` và cấu hình `API_PROXY_TARGET` cho terminal chạy Vite. Nếu đổi cổng web, sửa cả `APP_ORIGIN`.
- **PowerShell chặn `npm.ps1`:** dùng `npm.cmd`/`npx.cmd` thay cho `npm`/`npx`; không cần nới policy toàn máy.
- **Không tìm thấy `pg_dump`:** đặt `PG_BIN` trỏ thư mục PostgreSQL 18/bin; phiên bản pg_dump không được cũ hơn server nguồn.
- **Không tìm thấy tệp sau restore:** kiểm tra `UPLOAD_DIR` cùng bộ backup với database; không khôi phục riêng DB rồi dùng volume tệp từ thời điểm khác.

## 8. Tiếp tục phát triển

Đọc [quy tắc trong README](../README.md#project-rules), tài liệu nghiệp vụ và [DESIGN.md](../DESIGN.md). Làm từng chức năng trên `HoangGia`, kiểm tra phù hợp và commit riêng; không sửa migration đã áp dụng. Các giới hạn MVP và bằng chứng kiểm thử được ghi ở [tài liệu nghiệm thu](08-van-hanh-va-nghiem-thu.md).
