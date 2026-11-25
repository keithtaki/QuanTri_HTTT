# Đề xuất công nghệ và lý do lựa chọn

**Kết luận đề xuất:** React + TypeScript + Ant Design ở frontend; Python + FastAPI ở backend; PostgreSQL làm cơ sở dữ liệu; kiến trúc modular monolith.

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

**Chưa chọn Next.js ở phương án cơ sở:** yêu cầu hiện tại chưa đòi hỏi SSR/SEO; dùng thêm một tầng server JavaScript bên cạnh FastAPI làm tăng phạm vi vận hành. Nếu sau này có cổng nội dung công khai, đánh giá lại theo nhu cầu cụ thể.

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

### Ngôn ngữ: Python; framework: FastAPI

**Dùng cho:** REST API, xác thực/phân quyền, luật nghiệp vụ, SLA và báo cáo.

FastAPI dựa trên Python type hints, có validation qua Pydantic và tài liệu API theo OpenAPI. Các đặc tính này giúp mô tả hợp đồng dữ liệu, thử API và trình bày thiết kế hệ thống rõ hơn. [Nguồn FastAPI](https://fastapi.tiangolo.com/features/).

Lý do lựa chọn cho đề tài:

- Có thể tách từng module nghiệp vụ và kiểm thử rule độc lập với giao diện.
- OpenAPI giúp FE/BE phối hợp; sau này có thể sinh kiểu client từ hợp đồng API.
- Python thuận tiện nếu cần thêm xử lý dữ liệu/báo cáo; chưa cần AI hoặc thư viện phân tích lớn ở MVP.
- Backend tương đối gọn cho phạm vi service desk, nhưng vẫn cần thiết kế kiến trúc và kiểm soát chất lượng.

**Đánh đổi phải chấp nhận:** dự án dùng hai ngôn ngữ TypeScript/Python; cần đồng bộ hợp đồng API. FastAPI không tự cung cấp đầy đủ hệ thống quản trị, RBAC nghiệp vụ, lịch làm việc hoặc bộ máy SLA. Công việc CPU nặng không nên chạy trực tiếp trong request; cần đo tải trước khi tối ưu.

### So sánh backend thay thế

| Phương án | Khi nên ưu tiên | Điều cần cân nhắc |
|---|---|---|
| Python + FastAPI | Nhóm quen Python; muốn API rõ, kiểm thử rule dễ, có hướng phân tích dữ liệu | Hai ngôn ngữ FE/BE; tự thiết kế nhiều module nghiệp vụ |
| TypeScript + NestJS | Nhóm mạnh JavaScript/TypeScript và muốn dùng một ngôn ngữ | Cần thống nhất ORM, validation và tổ chức module; không tự giải quyết SLA. Nest có module, provider và guard. [Nguồn](https://docs.nestjs.com/) |
| C# + ASP.NET Core | Tổ chức đã có đội .NET, quy trình vận hành Microsoft hoặc thư viện dùng chung | Có thể là lựa chọn tốt hơn FastAPI khi tận dụng được năng lực sẵn có; cần khảo sát trước. [Nguồn](https://learn.microsoft.com/en-us/aspnet/core/introduction-to-aspnet-core) |

Không chọn backend chỉ theo tuyên bố “nhanh hơn”. Với hệ thống này, thiết kế dữ liệu, truy vấn, transaction, quyền và vận hành ảnh hưởng lớn đến chất lượng thực tế. Nếu đội tổ chức mạnh .NET, **khuyến nghị đổi sang ASP.NET Core thay vì học thêm Python chỉ để theo bản đề xuất này**.

### SQLAlchemy, Alembic và máy chủ API

- **SQLAlchemy:** ánh xạ dữ liệu và quản lý transaction; dùng để đảm bảo cập nhật ticket và lịch sử nhất quán. [Nguồn transaction](https://docs.sqlalchemy.org/en/20/orm/session_transaction.html).
- **Alembic:** quản lý các lần thay đổi cấu trúc CSDL bằng migration có phiên bản; tránh sửa thủ công lệch môi trường. [Nguồn Alembic](https://alembic.sqlalchemy.org/en/latest/).
- **Pydantic:** schema request/response và kiểm tra kiểu/ràng buộc; thuộc phương án FastAPI, không thay thế các rule quyền và chuyển trạng thái.
- **Uvicorn:** ASGI server cho FastAPI; số worker và tài nguyên sẽ xác định sau đo tải. [Hướng dẫn FastAPI chạy server](https://fastapi.tiangolo.com/deployment/manually/).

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

- **Redis + Celery:** khi cần gửi email đáng tin cậy, xử lý nền hoặc quét cảnh báo SLA ngay cả khi không ai mở trang. Celery là hệ thống task queue; đổi lại cần quản lý worker, broker, retry và tính idempotent. Redis là broker được đề xuất, không là nguồn dữ liệu ticket. [Nguồn Celery](https://docs.celeryq.dev/en/stable/getting-started/introduction.html).
- **SSO:** tích hợp identity provider hiện có bằng giao thức được hỗ trợ; không chọn nhà cung cấp trước khi khảo sát. RBAC nội bộ vẫn cần sau SSO.
- **Realtime:** polling có giới hạn đủ cho bản đầu; SSE/WebSocket chỉ thêm khi yêu cầu độ trễ hoặc tải chứng minh cần thiết.
- **Công cụ tìm kiếm riêng/BI riêng:** cân nhắc sau khi truy vấn và index PostgreSQL không đáp ứng nhu cầu đo được.

## Phát triển, kiểm thử và vận hành dự kiến

| Nhóm | Công cụ đề xuất | Mục đích |
|---|---|---|
| Kiểm thử BE | pytest + FastAPI TestClient/HTTP client tương thích phiên bản | Kiểm tra SLA, quyền, workflow, transaction và API. [pytest](https://docs.pytest.org/en/stable/) |
| Kiểm thử FE | Vitest + React Testing Library | Kiểm tra hành vi form, lỗi, quyền hiển thị và trạng thái tải. [Vitest](https://vitest.dev/guide/), [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) |
| Kiểm thử đầu-cuối | Playwright | Chạy kịch bản người dùng → IT → đánh giá trên trình duyệt. [Nguồn](https://playwright.dev/docs/intro) |
| Môi trường | Docker Compose | Khai báo và chạy các service cho phát triển/thử nghiệm; không đồng nghĩa tự có HA hoặc disaster recovery. [Nguồn](https://docs.docker.com/compose/intro/features-uses/) |
| Đầu vào web | Nginx | Phân phối FE tĩnh, chuyển `/api` tới backend, cấu hình HTTPS theo hạ tầng. [Nguồn](https://nginx.org/en/docs/beginners_guide.html) |
| CI | GitHub Actions | Chạy kiểm tra kiểu, test và build trước khi tích hợp; deploy sẽ là bước riêng khi có môi trường đích. [Nguồn](https://docs.github.com/en/actions/about-github-actions/understanding-github-actions) |

Các công cụ kiểm thử trong bảng là kế hoạch cho giai đoạn lập trình. Repository tài liệu hiện tại không chứa chương trình, pipeline hoặc kết quả kiểm thử phần mềm.

## Quản lý phiên bản và chi phí

- Khóa phiên bản tương thích khi bắt đầu triển khai; không ghi “latest” vào cấu hình triển khai thực tế.
- Kiểm tra React/Ant Design/Router, Python/FastAPI/Pydantic và driver PostgreSQL bằng một thử nghiệm kỹ thuật nhỏ trước khi chốt.
- Lưu lockfile, lịch cập nhật và kiểm tra lỗ hổng dependency; kiểm tra giấy phép thư viện và dịch vụ tại thời điểm sử dụng.
- Công cụ có thể không phát sinh phí bản quyền riêng trong một số cách dùng, nhưng hạ tầng, storage, email, nhân sự, backup và vận hành vẫn có chi phí. Chưa thể dự toán đáng tin cậy khi chưa có tải và môi trường đích.
