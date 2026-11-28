# Đề xuất công nghệ và lý do lựa chọn

**Kết luận đề xuất:** React + TypeScript + Ant Design ở frontend; TypeScript + Node.js + NestJS ở backend; Prisma ORM truy cập PostgreSQL; kiến trúc modular monolith.

Đây là lựa chọn ban đầu cho đề tài, chưa phải quyết định mua sắm hoặc cam kết triển khai. Chưa có dữ liệu về năng lực đội ngũ, hạ tầng sẵn có và tải thực tế. Không có benchmark hiệu năng của hệ thống trong giai đoạn này.

## Tiêu chí lựa chọn

1. **Phù hợp nghiệp vụ:** nhiều bảng dữ liệu, biểu mẫu, quyền truy cập và trạng thái xử lý.
2. **Dễ phân tích, học và bảo trì:** tách module, hợp đồng API rõ, kiểm thử được.
3. **Tính đúng của dữ liệu:** transaction, quan hệ và lịch sử; quan trọng hơn việc chạy theo số lượng công nghệ.
4. **Chi phí vận hành ban đầu hợp lý:** số thành phần triển khai vừa đủ; tận dụng kỹ năng và hạ tầng của tổ chức.
5. **Khả năng mở rộng có căn cứ:** có thể bổ sung tác vụ nền, tích hợp và báo cáo khi phát sinh nhu cầu.

Các nhận định “phù hợp”, “đề xuất” và “chưa cần” dưới đây là đánh giá của người phân tích dựa trên phạm vi đề tài; tài liệu chính thức được dùng để xác minh khả năng của công nghệ.

## Frontend

### React + TypeScript

**Dùng cho:** giao diện cổng người dùng, màn hình IT và dashboard quản lý.

**Lý do chọn:** ticket, trạng thái, quyền và báo cáo có thể biểu diễn bằng các kiểu dữ liệu rõ ràng; component giúp dùng chung bảng, bộ lọc, thông tin SLA và biểu mẫu. React có hướng dẫn chính thức về TypeScript và kiểm tra kiểu cho props/hook. [Nguồn React](https://react.dev/learn/typescript).

**Đánh đổi:** TypeScript cần thêm thời gian học, và chỉ kiểm tra kiểu ở quá trình phát triển; dữ liệu từ API vẫn cần kiểm tra trên server. React không tự cung cấp toàn bộ routing, server state hay phân quyền.

**Khi chọn khác:** Vue + TypeScript nếu đội đã làm Vue thành thạo; không cần đổi sang React chỉ vì xu hướng. Angular phù hợp khi tổ chức đã chuẩn hóa Angular và có đội bảo trì tương ứng.

### Vite

**Dùng cho:** môi trường phát triển và tạo bản build FE tĩnh.

**Lý do chọn:** ứng dụng nội bộ có đăng nhập, tập trung thao tác dữ liệu; SPA gọi backend riêng là phương án đủ rõ cho giai đoạn đầu. Vite cung cấp dev server và quy trình build frontend. [Nguồn Vite](https://vite.dev/guide/).

**Đánh đổi:** cần cấu hình điều hướng phía máy chủ khi dùng URL kiểu browser history. Các trang công khai cần SEO hoặc server rendering có thể phù hợp hơn với framework khác.

**Chưa chọn Next.js ở phương án cơ sở:** yêu cầu hiện tại chưa đòi hỏi SSR/SEO; React SPA với Vite đáp ứng hướng giao diện đã chọn. Bổ sung Next.js chạy SSR bên cạnh NestJS sẽ thêm một tầng server cần vận hành. Nếu sau này có cổng nội dung công khai, đánh giá lại theo nhu cầu cụ thể.

### Ant Design và Ant Design Icons

**Dùng cho:** Table, Form, Input, Select, DatePicker, Upload, Drawer, Modal xác nhận, thông báo thao tác và icon.

**Lý do chọn:** hệ thống ITSM thiên về nghiệp vụ; cần bộ component nhất quán và tương tác có sẵn hơn là tự thiết kế mọi control. Ant Design hướng tới ứng dụng doanh nghiệp và có hỗ trợ TypeScript. Locale `vi_VN` có trong tài liệu chính thức. [Giới thiệu Ant Design](https://ant.design/docs/react/introduce/), [hỗ trợ ngôn ngữ](https://ant.design/docs/react/i18n/).

**Đánh đổi:** có diện mạo mặc định rõ; cần cấu hình theme, kiểm tra bundle và xử lý responsive cho bảng nhiều cột. Có component không đồng nghĩa ứng dụng tự đạt yêu cầu accessibility; vẫn cần kiểm tra nhãn, bàn phím, focus và tương phản.

**So sánh phương án giao diện:**

| Phương án | Điểm phù hợp | Đánh đổi trong đề tài | Quyết định đề xuất |
|---|---|---|---|
| Ant Design | Màn hình quản trị, bảng, biểu mẫu nghiệp vụ | Cần chỉnh theme và tối ưu tải component | Chọn cho bản đầu |
| [MUI](https://mui.com/material-ui/getting-started/) | Phù hợp tổ chức theo Material Design | Cần kiểm tra component nào thuộc gói/tính năng phù hợp với nhu cầu và giấy phép tại thời điểm chọn | Cân nhắc nếu đã dùng Material |
| [Tailwind CSS + shadcn/ui](https://ui.shadcn.com/docs) | Chủ động giao diện và mã component | Đội phải tự đảm nhận nhiều phần ghép bảng, form và chuẩn hóa trải nghiệm | Cân nhắc nếu thiết kế riêng là ưu tiên chính |

Không mặc định dùng đồng thời nhiều bộ UI lớn. Phần so sánh này là đánh giá thiết kế, không phải kết quả đo tốc độ phát triển.

### TanStack Query + Fetch API

**Dùng cho:** tải danh sách ticket, cache chi tiết, mutation khi cập nhật, xử lý lỗi, đồng bộ lại dữ liệu sau phân công/đổi trạng thái.

TanStack Query xử lý trạng thái dữ liệu từ server; đó là lý do chọn thay vì tự quản lý toàn bộ bằng `useEffect` và state rời rạc. [Nguồn TanStack Query](https://tanstack.com/query/latest/docs/framework/react/overview). Fetch là API trình duyệt dùng để gửi HTTP request; cần xây một lớp xử lý lỗi/status thống nhất. [Nguồn Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API).

**Đánh đổi:** phải định nghĩa query key, thời gian stale và invalidation chính xác. Cache theo quyền và xóa khi đăng xuất để tránh lẫn dữ liệu giữa tài khoản. Không tự retry mutation có tác dụng phụ nếu chưa có cơ chế chống lặp.

**Chưa cần Redux ở bản đầu:** trạng thái UI có thể nằm trong component/Context, dữ liệu server do TanStack Query quản lý. Chỉ thêm store toàn cục khi có luồng trạng thái liên màn hình thực sự phức tạp. Axios là phương án thay thế nếu tổ chức có client HTTP chuẩn dùng sẵn, không phải phụ thuộc bắt buộc.

### Các thư viện FE còn lại

| Thư viện | Chức năng dự kiến | Lý do chọn và giới hạn |
|---|---|---|
| React Router | Điều hướng các màn hình và layout theo vai trò | Có cơ chế route/nested route cho React; bảo vệ route chỉ phục vụ UX, không thay thế kiểm tra quyền API. [Nguồn](https://reactrouter.com/start/declarative/routing) |
| Ant Design Form | Validation biểu mẫu và trạng thái trường | Dùng cùng bộ UI, tránh thêm một hệ quản lý form song song. Validation server vẫn là nguồn kiểm tra cuối cùng. [Nguồn](https://ant.design/components/form/) |
| Day.js | Giá trị cho DatePicker, định dạng và xử lý ngày giờ trên FE | API gọn; cấu hình locale và timezone nhất quán. Mọi phép tính SLA có thẩm quyền nằm ở backend. [Nguồn](https://day.js.org/docs/en/installation/installation) |
| Recharts | Biểu đồ số yêu cầu theo ngày, phân bố nhóm, tỷ lệ SLA | Dựa trên React component, phù hợp dashboard cơ bản; vẫn cần nhãn, đơn vị, bảng dữ liệu thay thế khi cần. [Nguồn](https://recharts.github.io/en-US/) |

**Không mặc định thêm React Hook Form/Zod:** Ant Design Form và schema backend đã đáp ứng nhu cầu cơ sở. Có thể thay chiến lược form nếu biểu mẫu động hoặc yêu cầu tái sử dụng schema thực tế chứng minh cần thiết.

## Backend

### Ngôn ngữ: TypeScript; môi trường chạy: Node.js; framework: NestJS

**Dùng cho:** REST API, xác thực/phân quyền, luật nghiệp vụ, SLA và báo cáo.

TypeScript là ngôn ngữ dùng để viết backend; mã được biên dịch thành JavaScript chạy trên Node.js. NestJS là framework tổ chức ứng dụng với module, controller, provider/service và dependency injection. Node.js không phải ngôn ngữ lập trình. [Tài liệu NestJS](https://docs.nestjs.com/).

Lý do lựa chọn cho đề tài:

- **Thống nhất TypeScript ở FE/BE:** đội phát triển dùng chung ngôn ngữ để mô tả ticket, trạng thái và hợp đồng API. Điều này hỗ trợ phối hợp và bảo trì; không có nghĩa model CSDL được gửi trực tiếp cho frontend.
- **Cấu trúc phù hợp nghiệp vụ ITSM:** tách các module tài khoản, ticket, danh mục, SLA và báo cáo; service giữ luật nghiệp vụ, guard kiểm tra phiên/quyền ở đầu vào, kết hợp kiểm tra quyền theo từng đối tượng trong service. Đây là cách áp dụng NestJS vào đề tài, không phải chức năng ITSM có sẵn.
- **Phù hợp hướng xử lý I/O:** phần lớn luồng dự kiến đọc/ghi CSDL, nhận tệp và gọi dịch vụ tích hợp. Mô hình bất đồng bộ của Node.js phù hợp loại công việc chờ I/O này; cần giữ event loop thông thoáng. Đây là nhận định theo luồng nghiệp vụ, chưa phải kết quả đo tải. [Hướng dẫn Node.js về event loop](https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop).
- **Dễ chia trách nhiệm và kiểm thử:** dependency injection giúp thay thế phụ thuộc trong kiểm thử; hợp đồng OpenAPI giúp FE/BE đối chiếu request/response. Phạm vi hiện tại chưa có yêu cầu phân tích dữ liệu chuyên sâu để cần thêm một runtime Python.

**Đánh đổi phải chấp nhận:** NestJS có nhiều quy ước và lớp tổ chức hơn một API nhỏ; đội cần nắm module, dependency injection và xử lý bất đồng bộ. TypeScript không kiểm tra dữ liệu lúc chạy, nên vẫn cần validation ở backend. NestJS không tự cung cấp workflow ITSM, RBAC theo ticket, lịch làm việc hoặc bộ máy SLA; các phần này phải thiết kế và kiểm thử.

**Giới hạn hiệu năng:** Node.js cũng có thể bị chặn event loop bởi mã đồng bộ hoặc tính toán CPU nặng. Khi phát sinh xuất báo cáo lớn hoặc xử lý tệp nặng, cần đo tải và cân nhắc worker thread/tiến trình riêng; đưa vào hàng đợi chỉ có ích nếu bố trí worker phù hợp. Không suy ra Node.js luôn nhanh hơn Python hoặc .NET. [Căn cứ Node.js](https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop).

### So sánh lựa chọn chính và phương án thay thế

| Phương án | Khi nên ưu tiên | Điều cần cân nhắc |
|---|---|---|
| **TypeScript + Node.js + NestJS — lựa chọn chính** | Thống nhất với FE TypeScript; cần cấu trúc rõ cho nhiều phân hệ nghiệp vụ | Cần học quy ước NestJS, validation lúc chạy và quản lý event loop. [Nguồn](https://docs.nestjs.com/) |
| Python + FastAPI — thay thế | Đội đã thành thạo Python hoặc có hệ thống Python cần tích hợp sâu | Có hỗ trợ async I/O; không bị loại vì “không làm backend tốt”. Với FE hiện tại, đội phải duy trì hai ngôn ngữ. [Nguồn FastAPI](https://fastapi.tiangolo.com/async/) |
| C# + ASP.NET Core — thay thế | Tổ chức đã có đội .NET, hạ tầng hoặc thư viện dùng chung | Cần đối chiếu năng lực bảo trì và khả năng tích hợp với hướng TypeScript đã chọn. [Nguồn](https://learn.microsoft.com/en-us/aspnet/core/introduction-to-aspnet-core) |

Đề xuất hiện hành chọn **TypeScript + Node.js + NestJS** vì sát phạm vi và thống nhất với frontend. Bảng so sánh ghi lại điều kiện xem xét phương án khác, không để ngỏ lựa chọn chính. Thiết kế dữ liệu, truy vấn, transaction, quyền và vận hành vẫn quyết định chất lượng thực tế; chưa có benchmark giữa các stack.

### Thư viện backend và vai trò

- **Prisma ORM:** truy vấn có kiểu và tích hợp vào NestJS qua provider. Chọn để mô hình dữ liệu và thao tác PostgreSQL dễ theo dõi trong dự án TypeScript. Cập nhật ticket, SLA và lịch sử phải nằm trong transaction do ứng dụng thiết kế; ORM không tự đảm bảo mọi thao tác nhiều bước là nguyên tử. [Tích hợp Prisma với NestJS](https://docs.nestjs.com/recipes/prisma), [transaction của Prisma](https://www.prisma.io/docs/orm/fundamentals/transactions).
- **Cơ chế migration của Prisma:** lưu và áp dụng thay đổi cấu trúc CSDL có phiên bản, giúp tránh lệch môi trường. Cần review thay đổi, thử trên môi trường thử nghiệm và lên kế hoạch dữ liệu/khôi phục trước khi áp dụng thật. Tên lệnh và định dạng migration phụ thuộc phiên bản được chốt. [Tài liệu migration](https://www.prisma.io/docs/orm/migrations/how-migrations-work).
- **ValidationPipe + class-validator + class-transformer:** khai báo DTO bằng class, kiểm tra ràng buộc đầu vào và chuyển đổi dữ liệu theo cấu hình rõ ràng. Chọn vì có cơ chế tích hợp được NestJS hướng dẫn; cấu hình từ chối trường ngoài danh sách và không tin kiểu TypeScript từ client. Validation cấu trúc không thay thế quyền truy cập hay rule chuyển trạng thái. [Tài liệu validation](https://docs.nestjs.com/techniques/validation).
- **@nestjs/swagger:** mô tả OpenAPI từ API/DTO để đối chiếu hợp đồng và hỗ trợ sinh client khi cần. Response DTO chỉ công bố trường được phép theo vai trò; không dùng trực tiếp model Prisma làm hợp đồng FE hoặc trả dữ liệu nhạy cảm. Tài liệu OpenAPI không tự thực thi validation hay phân quyền. [Tài liệu OpenAPI](https://docs.nestjs.com/openapi/introduction).

**Đánh đổi của Prisma:** cần quản lý vòng đời kết nối, migration và kiểu sinh ra theo phiên bản; báo cáo phức tạp vẫn cần hiểu SQL, index và kế hoạch truy vấn. ORM không thay thế tối ưu CSDL hay kiểm tra quyền. Số tiến trình Node.js và giới hạn connection pool chỉ chốt sau khi biết tải và hạ tầng.

## Cơ sở dữ liệu và tệp

### PostgreSQL

Ticket liên quan người gửi, nhân viên IT, dịch vụ, bình luận, sự kiện SLA và đánh giá. Đây là dữ liệu có quan hệ rõ và cần cập nhật đồng bộ.

PostgreSQL cung cấp transaction: nhóm thay đổi thành một đơn vị thành công hoặc thất bại cùng nhau. Dự án áp dụng cơ chế đó cho thao tác đổi trạng thái + ghi lịch sử + tạo sự kiện thông báo. [Nguồn PostgreSQL](https://www.postgresql.org/docs/current/tutorial-transactions.html).

**Lý do chọn:** phù hợp ràng buộc khóa ngoại, dữ liệu lịch sử và báo cáo SQL; có thể dùng chung một CSDL ở giai đoạn đầu.

**Đánh đổi:** cần vận hành backup/restore, migration, kết nối và index. Không có cơ sở để cam kết dung lượng hoặc số người dùng tối đa trước khi đo tải.

**Phương án thay thế:** SQL Server nếu tổ chức đã có hệ thống, giấy phép và đội vận hành; MySQL nếu đội đã chuẩn hóa MySQL. SQLite chỉ nên là lựa chọn thử nghiệm gọn trên một máy, không dùng kết quả thử SQLite để kết luận hành vi concurrent của PostgreSQL. MongoDB không được chọn mặc định vì dữ liệu lõi thiên về quan hệ và ràng buộc, không phải vì MongoDB không thể làm ticketing.

### Lưu trữ tệp

Metadata ở PostgreSQL; nội dung tệp ở storage riêng. Demo một máy có thể dùng volume lưu tệp. Khi nhiều instance hoặc cần quản trị vòng đời tốt hơn, chọn object storage tương thích S3 dựa trên hạ tầng và điều khoản dịch vụ thực tế. Quyền tải tệp phải kế thừa quyền ticket; không tạo URL công khai cho tài liệu nội bộ.

## Thành phần mở rộng có điều kiện

- **BullMQ + Redis, tích hợp bằng @nestjs/bullmq:** bổ sung khi cần gửi email nền, xử lý nền hoặc quét cảnh báo SLA ngay cả khi không ai mở trang. BullMQ quản lý hàng đợi trên Redis, phù hợp cùng hệ Node.js/TypeScript. Đổi lại cần vận hành worker, Redis, retry/backoff, cơ chế chống xử lý lặp và theo dõi job thất bại. Dùng outbox để ghi sự kiện cùng transaction ticket rồi chuyển vào hàng đợi; PostgreSQL vẫn là nguồn dữ liệu nghiệp vụ. Chưa cần thành phần này chỉ để hiển thị thời hạn SLA trong MVP. [Tài liệu queue của NestJS](https://docs.nestjs.com/techniques/queues).
- **SSO:** tích hợp identity provider hiện có bằng giao thức được hỗ trợ; không chọn nhà cung cấp trước khi khảo sát. RBAC nội bộ vẫn cần sau SSO.
- **Realtime:** polling có giới hạn đủ cho bản đầu; SSE/WebSocket chỉ thêm khi yêu cầu độ trễ hoặc tải chứng minh cần thiết.
- **Công cụ tìm kiếm riêng/BI riêng:** cân nhắc sau khi truy vấn và index PostgreSQL không đáp ứng nhu cầu đo được.

## Phát triển, kiểm thử và vận hành dự kiến

| Nhóm | Công cụ đề xuất | Mục đích |
|---|---|---|
| Kiểm thử BE | Jest + @nestjs/testing + Supertest | Jest kiểm tra rule SLA/workflow; @nestjs/testing dựng module và thay phụ thuộc; Supertest kiểm tra API, validation, phiên và quyền. Kiểm thử transaction/đồng thời dùng PostgreSQL thử nghiệm, không chỉ mock ORM. [Hướng dẫn NestJS](https://docs.nestjs.com/fundamentals/testing) |
| Kiểm thử FE | Vitest + React Testing Library | Kiểm tra hành vi form, lỗi, quyền hiển thị và trạng thái tải. [Vitest](https://vitest.dev/guide/), [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) |
| Kiểm thử đầu-cuối | Playwright | Chạy kịch bản người dùng → IT → đánh giá trên trình duyệt. [Nguồn](https://playwright.dev/docs/intro) |
| Môi trường | Docker Compose | Khai báo và chạy các service cho phát triển/thử nghiệm; không đồng nghĩa tự có HA hoặc disaster recovery. [Nguồn](https://docs.docker.com/compose/intro/features-uses/) |
| Đầu vào web | Nginx | Phân phối FE tĩnh, chuyển `/api` tới backend, cấu hình HTTPS theo hạ tầng. [Nguồn](https://nginx.org/en/docs/beginners_guide.html) |
| CI | GitHub Actions | Chạy kiểm tra kiểu, test và build trước khi tích hợp; deploy sẽ là bước riêng khi có môi trường đích. [Nguồn](https://docs.github.com/en/actions/about-github-actions/understanding-github-actions) |

Các công cụ kiểm thử trong bảng đã được dùng cho MVP trên `HoangGia`. Phiên bản khóa trong `package.json` và `package-lock.json`; pipeline ở `.github/workflows/ci.yml`. Xem [bằng chứng nghiệm thu](08-van-hanh-va-nghiem-thu.md) và [hướng dẫn chạy](07-huong-dan-chay-du-an.md), không suy ra kết quả kiểm thử chỉ từ lựa chọn công nghệ.

## Quản lý phiên bản và chi phí

- Khóa phiên bản tương thích khi bắt đầu triển khai; không ghi “latest” vào cấu hình triển khai thực tế.
- Chọn nhánh Node.js LTS còn được hỗ trợ tại thời điểm triển khai; kiểm tra tương thích TypeScript/NestJS, Prisma, driver/adapter PostgreSQL và React/Ant Design/Router bằng một thử nghiệm kỹ thuật nhỏ.
- Xác minh validation DTO, OpenAPI, đăng nhập bằng session, transaction và migration trước khi khóa bộ phiên bản; kiểm tra BullMQ/Redis riêng khi bổ sung tác vụ nền.
- Lưu lockfile, lịch cập nhật và kiểm tra lỗ hổng dependency; kiểm tra giấy phép thư viện và dịch vụ tại thời điểm sử dụng.
- Công cụ có thể không phát sinh phí bản quyền riêng trong một số cách dùng, nhưng hạ tầng, storage, email, nhân sự, backup và vận hành vẫn có chi phí. Chưa thể dự toán đáng tin cậy khi chưa có tải và môi trường đích.
