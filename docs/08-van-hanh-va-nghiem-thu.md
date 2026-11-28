# Vận hành và nghiệm thu MVP

Ngày ghi nhận: **28/11/2026**, nhánh `HoangGia`. Phạm vi là bản MVP chạy local/demo; chưa có pilot với người dùng thật hoặc quyết định go-live của tổ chức. Cách cài và chạy từng bước nằm ở [tài liệu 07](07-huong-dan-chay-du-an.md).

## Cấu hình vận hành

- FE và API dùng cùng origin. Development: Vite proxy `/api`; Docker: Nginx phục vụ static FE và proxy API.
- API xác thực bằng session PostgreSQL; cookie HttpOnly/SameSite, Secure khi production. Mọi thao tác thay đổi yêu cầu CSRF và kiểm tra Origin. HTTPS phải được cấu hình thực sự trước khi dùng `NODE_ENV=production`.
- `HOST` mặc định localhost; container dùng `0.0.0.0`. `TRUST_PROXY_HOPS=0` khi truy cập trực tiếp, `1` khi đúng một reverse proxy đáng tin phía trước. Không công khai API để bỏ qua proxy.
- `APP_ORIGIN` là origin chính xác, không có đường dẫn hoặc dấu `/` cuối. Production yêu cầu `https://`. Cấu hình Nginx mẫu chỉ phục vụ local HTTP, chưa bao gồm chứng chỉ/TLS.
- `/api/health` truy vấn DB và trả `status: ok` khi kết nối được. Khi lỗi, kiểm tra log API và tình trạng PostgreSQL. Health không phải đo SLA người dùng.
- `/api/docs` chỉ có ngoài production; hợp đồng OpenAPI được lưu trong repository. Không log mật khẩu, cookie, token hoặc dump nội dung yêu cầu vào hệ thống log công khai.
- Tệp lưu theo khóa UUID ngoài public webroot; API kiểm tra quyền trước khi tải, không phân phối upload trực tiếp bằng Nginx. Lưu ý bộ backup có thể chứa dữ liệu và session của người dùng, cần bảo vệ như dữ liệu gốc.

## Sao lưu và khôi phục

### Local — backup nhất quán cả CSDL và tệp

Cần PostgreSQL CLI 18, đường dẫn `PG_BIN` nếu chưa có trên PATH, `.env` có đúng DATABASE_URL/UPLOAD_DIR. Tất cả lệnh chạy từ gốc repository. Dừng API và các tiến trình ghi dữ liệu bằng `Ctrl+C`; giữ PostgreSQL chạy. Không chạy test hoặc seed trong lúc backup.

```powershell
$env:MAINTENANCE_CONFIRMED = '1'
$itsmBackup = '.data/backup-' + (Get-Date -Format 'yyyyMMdd-HHmmss')
try {
  node scripts/run-env.mjs node scripts/backup.mjs $itsmBackup
} finally {
  Remove-Item Env:MAINTENANCE_CONFIRMED
}
```

Script chỉ tạo thư mục mới, xuất `database.dump`, sao chép các tệp được metadata tham chiếu và tạo `manifest.json`: số bản ghi, SHA-256 dump, ID/khóa/kích thước/checksum từng tệp. Thiếu tệp hoặc sai kích thước sẽ thất bại; bộ backup thất bại không được xem là hoàn tất. Cờ `MAINTENANCE_CONFIRMED` là xác nhận của người vận hành đã dừng writer, không phải khóa tự động.

Sau khi thành công, khởi động lại API và chuyển cả thư mục backup đến nơi lưu trữ được phân quyền ngoài máy đang chạy. Thư mục `.data` không nằm trong Git; Git không phải bản sao dữ liệu.

### Local — restore vào đích mới, không ghi đè

Giữ biến `$itsmBackup` từ lệnh trên hoặc đặt lại bằng đường dẫn một bộ backup hoàn tất. Tài khoản PostgreSQL dùng để restore phải có quyền tạo DB. Đặt tên mới theo mẫu sau:

```powershell
$itsmRestoreName = 'itsm_restore_' + (Get-Date -Format 'yyyyMMddHHmmss')
$itsmRestoreFiles = '.data/uploads-' + $itsmRestoreName
node scripts/run-env.mjs node scripts/restore.mjs $itsmBackup $itsmRestoreName $itsmRestoreFiles
```

Script kiểm tra checksum trước khi restore; từ chối tên DB không bắt đầu bằng `itsm_restore_`, DB đã tồn tại hoặc thư mục tệp đã tồn tại. Sau restore, đối chiếu số bản ghi, metadata, kích thước/checksum tệp và trả thông báo thành công. Nếu lỗi giữa chừng, đích mới có thể còn dữ liệu khôi phục một phần; không chuyển traffic vào đích đó.

Sau khi xác minh thành công:

1. Dừng API cũ và lưu lại cấu hình kết nối cũ.
2. Trong database vừa khôi phục, thu hồi session cũ bằng `DELETE FROM "Session";` qua `psql` hoặc công cụ quản trị.
3. Đổi tên DB ở `DATABASE_URL` sang `$itsmRestoreName` và `UPLOAD_DIR` sang thư mục `$itsmRestoreFiles` (tuyệt đối hoặc tương đối gốc repo). Không đổi TEST_DATABASE_URL sang DB này.
4. Khởi động API, kiểm tra health, đăng nhập lại, mở ticket mẫu và tải một tệp đối chiếu.
5. Chỉ đưa người dùng vào sau khi kiểm tra; giữ DB/tệp cũ để có thể quay lại. Nếu rollback, dừng writer rồi đưa cả URL DB và thư mục tệp về cùng bộ cũ.

Kiểm thử tự động `node scripts/run-env.mjs --test node scripts/verify-restore.mjs` đã được dùng để phục hồi thật trên PostgreSQL test và đối chiếu tệp. Lệnh này tạo/xóa database kiểm tra riêng, không thay cho diễn tập trên môi trường vận hành của tổ chức.

### Docker — xuất bộ dữ liệu trước khi cập nhật

Compose mặc định giữ DB/tệp bằng hai named volume. Không sao chép trực tiếp thư mục data PostgreSQL khi DB đang chạy. Với bản Docker local, có thể xuất dump và tệp như sau:

```powershell
$itsmDockerBackup = '.data/docker-backup-' + (Get-Date -Format 'yyyyMMdd-HHmmss')
New-Item -ItemType Directory -Path $itsmDockerBackup
docker compose --env-file .env.docker -f infra/docker/compose.yml stop web api
docker compose --env-file .env.docker -f infra/docker/compose.yml exec -T db pg_dump -U itsm -d itsm --format=custom --no-owner --no-privileges --file=/tmp/itsm-backup.dump
docker compose --env-file .env.docker -f infra/docker/compose.yml cp db:/tmp/itsm-backup.dump "$itsmDockerBackup/database.dump"
docker compose --env-file .env.docker -f infra/docker/compose.yml cp api:/app/storage/uploads "$itsmDockerBackup/uploads"
docker compose --env-file .env.docker -f infra/docker/compose.yml start api web
```

Kiểm tra từng lệnh thành công. Ghi thêm ngày backup, Git SHA (`git rev-parse HEAD`) và checksum các tệp (`Get-FileHash`) vào nơi quản lý backup. Đây là **bộ dump + thư mục uploads**, không có manifest của script local, nên không đưa trực tiếp vào `scripts/restore.mjs`.

Để diễn tập phục hồi bộ Docker trên PostgreSQL local: tạo một database trống mới, dùng `pg_restore --no-owner --no-privileges --dbname <tên_db_mới> <database.dump>` với cấu hình kết nối PostgreSQL của môi trường đích, đặt `UPLOAD_DIR` vào thư mục uploads đã sao chép rồi chạy cách B. Đối chiếu số ticket/tệp và checksum nguồn–đích, đăng nhập và tải minh chứng trước khi xác nhận đạt. Chưa có script tự động chuyển volume Docker vào production.

## Kiểm tra và bằng chứng

Kết quả local đã xác nhận: **10 unit cases + 1 component test, 2 integration tests, 30 API tests/8 suites, 1 E2E đa vai trò** đều đạt; lint, format, typecheck, build và Prisma generate/migrate đạt. Cài sạch `npm ci` và audit trả **0 lỗ hổng được báo tại thời điểm kiểm tra**. Đã khởi động Compose thật, tạo admin, login/logout qua Nginx, tải lại route quản trị và kiểm tra health/DB. Backup/restore thật đạt đối chiếu metadata, số bản ghi, kích thước và SHA-256. Kết quả CI trên GitHub cần đối chiếu run tương ứng SHA, không suy ra từ kết quả local.

Các suite nằm trong repository, chạy độc lập với database dùng thật:

- Unit/component: ma trận ưu tiên, từ chối session không có trong kho và form đăng nhập.
- Integration PostgreSQL: rollback sau lỗi khóa ngoại, cạnh tranh cùng version và rollback tác dụng phụ của bên thua.
- API PostgreSQL: auth/CSRF/khóa/hết hạn phiên, danh mục, quyền ticket, workflow, conversation/tệp, SLA, feedback và reports.
- E2E Chromium: USER gửi → TECH tiếp nhận/tự nhận/xử lý → trao đổi nội bộ/chờ bổ sung → USER phản hồi/tệp → hoàn tất/mở lại/hoàn tất/đóng/CSAT → MANAGER báo cáo/CSV → ADMIN bị chặn ticket → đăng xuất. Có kiểm tra mobile 390px, menu và overflow.
- Kiểm tra ảnh thực tế desktop/mobile/detail/reports: `.impeccable/review/`; dữ liệu trong ảnh được ghi rõ là mẫu. Token và quy tắc giao diện ở `DESIGN.md`.
- Cài sạch từ lockfile, Prisma generate/migrate, lint, format, typecheck, build, sinh OpenAPI và audit dependency.

Đối chiếu tiêu chí trong [tài liệu 04](04-lo-trinh-va-nghiem-thu.md):

- **AC-01–03:** `test/api/tickets.spec.ts` — mã/idempotency, validation và quyền; E2E gửi/xem ticket.
- **AC-04–05, AC-07:** `test/api/workflow.spec.ts` — phân công, trạng thái, xung đột; integration kiểm tra transaction và rollback.
- **AC-06, AC-08, AC-17:** `test/api/conversation.spec.ts` và `test/api/sla.spec.ts` — nội bộ, metadata/tệp, chờ/tiếp tục, phản hồi đầu tiên; E2E xác nhận hành vi UI.
- **AC-09, AC-15:** `test/api/sla.spec.ts` — warning/overdue, snapshot/version, áp dụng lại và giữ vi phạm.
- **AC-10–12:** `test/api/workflow.spec.ts`, `test/api/feedback.spec.ts`, `test/api/sla.spec.ts` — nguyên nhân/kết quả, đóng/mở lại, CSAT/chu kỳ và ngân sách.
- **AC-13–14:** `test/api/reports.spec.ts` — cohort, backlog trước kỳ, phạm vi nhóm, mẫu số và CSV chống formula injection.
- **AC-16:** `test/api/auth.spec.ts` — logout/hết hạn/khóa tài khoản; E2E đăng xuất về màn hình login.
- **AC-18:** `scripts/verify-restore.mjs` — dump/restore PostgreSQL, số bản ghi và SHA-256 tệp thực tế.

Các đường dẫn `test/...` bên trên tương đối với `apps/api`. Đây là bằng chứng cho kịch bản MVP; không thay thế khảo sát tải, pentest độc lập hoặc nghiệm thu của tổ chức.

## CI và dependency

`.github/workflows/ci.yml` chạy trên push `HoangGia`/`main` và pull request: kiểm tra mã, DB test PostgreSQL, build, OpenAPI drift, Playwright, npm audit; job riêng build hai container. Artifact test được upload kể cả khi thất bại. Không có tự động deploy production.

Prisma/client được giữ ở **6.19.3**. Dependency gián tiếp `deepmerge-ts` và `effect` được khóa bằng overrides gốc và lockfile tương ứng để xử lý các advisory npm audit phát hiện. Đã kiểm tra lại `npm ci`, Prisma generate/migrate và các suite; không nâng major Prisma để né cảnh báo. Tham khảo [npm overrides](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/#overrides), [thay đổi deepmerge-ts](https://github.com/RebeccaStevens/deepmerge-ts/releases).

## Giới hạn và điều kiện trước vận hành thật

- SLA hiện tại là **24/7**, hiển thị GMT+7; chưa có lịch nghỉ hoặc escalation tự động. Vi phạm được tính khi đọc và lưu dấu trong transaction khi có cập nhật; không có scheduler/email gửi khi không ai mở hệ thống.
- Báo cáo giới hạn 10.000 ticket mỗi tập dữ liệu; vượt giới hạn báo lỗi yêu cầu thu hẹp bộ lọc. Backlog và phân nhóm là hiện tại; không phải lịch sử chốt cuối kỳ.
- Chưa có SSO, email/BullMQ/Redis, CMDB, kho tri thức, phê duyệt điện tử hoặc AI.
- Chưa benchmark tải thực, chưa kiểm thử nhiều replica/HA và chưa pilot với dữ liệu thật. Rate limit login trong bộ nhớ phù hợp một API instance; cần kho chia sẻ nếu mở rộng instance.
- Upload có kiểm tra loại/nội dung và giới hạn; chưa tích hợp quét malware. Tổ chức cần quyết định retention, giám sát, RPO/RTO và người chịu trách nhiệm backup.
- Frontend đã tách feature theo route, vẫn có cảnh báo chunk chính lớn của Vite; chưa tuyên bố đạt chỉ tiêu tốc độ trên mạng yếu. Chưa kiểm thử Safari/Firefox.
- Thêm HTTPS, cấu hình trusted proxy đúng topology, tài khoản/secret riêng, theo dõi lỗi, phương án rollback cùng dữ liệu và diễn tập restore trước go-live.
