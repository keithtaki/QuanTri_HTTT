# Nguồn tham khảo

Ngày đối chiếu: **25/11/2026**. Ưu tiên tài liệu từ nhà phát triển công nghệ và nguồn trực tiếp về sản phẩm/nghiệp vụ.

Các nguồn xác minh khái niệm và khả năng của công nghệ. Việc chọn stack, phạm vi MVP, ma trận ưu tiên, mức SLA và lộ trình là đề xuất của người phân tích cho đề tài, không phải yêu cầu bắt buộc từ các nguồn.

## Nghiệp vụ ITSM

- [Atlassian — Service request management](https://www.atlassian.com/itsm/service-request-management): phân biệt service request và incident; vòng đời yêu cầu.
- [Atlassian — Service level agreements](https://www.atlassian.com/itsm/service-request-management/slas): mục tiêu và chỉ số phản hồi/xử lý.

Atlassian là nguồn trực tiếp của một nhà cung cấp sản phẩm ITSM, không thay thế tài liệu chuẩn/chứng nhận ITIL. Bộ đề xuất không tuyên bố chứng nhận hoặc tuân thủ đầy đủ ITIL.

## Frontend

- [React — Using TypeScript](https://react.dev/learn/typescript).
- [Vite — Getting started](https://vite.dev/guide/).
- [Ant Design — Introduction](https://ant.design/docs/react/introduce/).
- [Ant Design — Internationalization](https://ant.design/docs/react/i18n/).
- [Ant Design — Form](https://ant.design/components/form/).
- [TanStack Query — Overview](https://tanstack.com/query/latest/docs/framework/react/overview).
- [React Router — Routing](https://reactrouter.com/start/declarative/routing).
- [Day.js — Installation](https://day.js.org/docs/en/installation/installation).
- [Recharts — Official documentation](https://recharts.github.io/en-US/).
- [MDN — Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API).
- [Material UI — Overview](https://mui.com/material-ui/getting-started/): phương án giao diện thay thế.
- [shadcn/ui — Introduction](https://ui.shadcn.com/docs): phương án giao diện thay thế.

## Backend, dữ liệu và bảo mật

- [Node.js — Don't block the event loop](https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop): khả năng xử lý I/O và giới hạn với công việc CPU nặng.
- [NestJS — Documentation](https://docs.nestjs.com/): framework backend chính dùng với TypeScript và Node.js.
- [NestJS — Validation](https://docs.nestjs.com/techniques/validation): ValidationPipe, class-validator và class-transformer.
- [NestJS — OpenAPI introduction](https://docs.nestjs.com/openapi/introduction): mô tả hợp đồng API bằng @nestjs/swagger.
- [NestJS — Prisma integration](https://docs.nestjs.com/recipes/prisma): tổ chức provider truy cập CSDL.
- [Prisma — Transactions](https://www.prisma.io/docs/orm/fundamentals/transactions).
- [Prisma — How migrations work](https://www.prisma.io/docs/orm/migrations/how-migrations-work).
- [PostgreSQL — Transactions](https://www.postgresql.org/docs/current/tutorial-transactions.html).
- [NestJS — Queues](https://docs.nestjs.com/techniques/queues): BullMQ, Redis và @nestjs/bullmq cho phần mở rộng tác vụ nền.
- [OWASP — Session management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html).
- [OWASP — Password storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html): hash mật khẩu cho local account, độc lập với framework backend.
- [FastAPI — Concurrency and async/await](https://fastapi.tiangolo.com/async/): căn cứ so sánh phương án thay thế Python; không thuộc stack chính.
- [Microsoft — ASP.NET Core overview](https://learn.microsoft.com/en-us/aspnet/core/introduction-to-aspnet-core): phương án thay thế.

## Kiểm thử và vận hành

- [NestJS — Testing](https://docs.nestjs.com/fundamentals/testing): Jest, @nestjs/testing và Supertest.
- [Vitest — Guide](https://vitest.dev/guide/).
- [React Testing Library — Introduction](https://testing-library.com/docs/react-testing-library/intro/).
- [Playwright — Introduction](https://playwright.dev/docs/intro).
- [Docker — Why use Compose](https://docs.docker.com/compose/intro/features-uses/).
- [Nginx — Beginner’s guide](https://nginx.org/en/docs/beginners_guide.html).
- [GitHub — Understanding GitHub Actions](https://docs.github.com/en/actions/about-github-actions/understanding-github-actions).

Không cố định phiên bản thư viện trong giai đoạn phân tích. Khi bắt đầu xây dựng cần chọn bộ phiên bản tương thích, kiểm tra điều khoản giấy phép và tạo lockfile để bảo đảm khả năng tái lập.
