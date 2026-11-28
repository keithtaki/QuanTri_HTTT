# Lộ trình dự kiến và tiêu chí nghiệm thu

**MVP đã được triển khai trên nhánh `HoangGia` theo yêu cầu tiếp theo của người dùng.** Lộ trình bên dưới giữ vai trò khung phân tích ban đầu; tiến độ thực tế ở [tài liệu 06](06-ke-hoach-trien-khai.md), bằng chứng kiểm tra ở [tài liệu 08](08-van-hanh-va-nghiem-thu.md). Chưa có cam kết go-live, chi phí hoặc tải production.

## Chia phạm vi

### MVP — bám sát đề tài

- Đăng nhập, tài khoản, vai trò và phạm vi quyền.
- Danh mục dịch vụ; gửi, tìm, lọc và xem ticket.
- Phân loại Incident/Service Request; mức ảnh hưởng, khẩn cấp, ưu tiên.
- Phân công; workflow xử lý; trao đổi công khai/nội bộ; minh chứng đính kèm.
- SLA phản hồi/xử lý, trạng thái cảnh báo trên giao diện và lịch sử.
- Kết quả, nguyên nhân, xác nhận đóng/mở lại và đánh giá.
- Dashboard, thống kê theo dịch vụ/thời gian/nguyên nhân, xuất báo cáo.
- Cấu hình danh mục và chính sách; cơ chế audit và backup cơ bản.

### Mở rộng sau MVP

- Email/nhắc việc tự động, worker và retry; cảnh báo quá hạn khi không có người mở ứng dụng.
- Kho tri thức, gợi ý bài viết và quy trình duyệt nội dung.
- Phê duyệt điện tử và các biểu mẫu tùy loại dịch vụ.
- Lịch hỗ trợ phức tạp, nhiều ngày nghỉ/múi giờ nếu khảo sát yêu cầu.
- SSO, tích hợp email/chat, danh mục tài sản, Problem/Change Management.

Phần mở rộng có thể trở thành bắt buộc trước vận hành thật. Ví dụ: tổ chức yêu cầu SSO thì SSO phải nằm trong điều kiện go-live, dù chưa cần cho bản trình diễn học thuật.

## Trình tự thực hiện đề xuất

| Bước | Nội dung | Đầu ra để xem xét |
|---|---|---|
| 1. Khảo sát và chốt phạm vi | Vai trò, loại dịch vụ, quy trình hiện tại, tải, lịch/SLA, tích hợp | Yêu cầu được xác nhận; danh mục MVP và các giả định đã giải quyết |
| 2. Thiết kế chi tiết | Use case, workflow ngoại lệ, dữ liệu, API, quyền, bố cục màn hình | Bộ thiết kế đủ để FE/BE cùng triển khai; kịch bản nghiệm thu |
| 3. Thử nghiệm kỹ thuật | Xác minh tương thích TypeScript/Node.js/NestJS/Prisma và FE; kết nối PostgreSQL, migration, transaction, session, validation DTO và OpenAPI | Bộ phiên bản tương thích cho stack đã chọn; rủi ro kỹ thuật và phương án xử lý |
| 4. Xây dựng luồng cốt lõi | Tạo ticket → tiếp nhận → phân công → xử lý → xác nhận | Luồng hoàn chỉnh trước khi thêm nhiều tính năng phụ |
| 5. SLA, báo cáo và quản trị | Công thức thời gian, lịch sử, CSAT, dashboard, danh mục | Số liệu đối chiếu được với dữ liệu và sự kiện gốc |
| 6. Kiểm thử và pilot | Đa vai trò, lỗi, đồng thời, tải, backup/restore, dùng thử | Biên bản kết quả, lỗi còn lại và quyết định đưa vào sử dụng |

Không ấn định số tuần khi chưa biết nhân sự và thời lượng tham gia. Sau bước 1–2 mới ước lượng dựa trên công việc cụ thể và năng lực đội ngũ.

## Kịch bản nghiệm thu chức năng dự kiến

Các tiêu chí bên dưới được dùng khi triển khai MVP. [Tài liệu nghiệm thu](08-van-hanh-va-nghiem-thu.md#kiểm-tra-và-bằng-chứng) ánh xạ AC-01–18 đến suite/script đã thực hiện và nêu các giới hạn; tiêu chí ở đây không tự chứng minh phần mềm đã đạt.

| Mã | Kịch bản | Điều kiện đạt |
|---|---|---|
| AC-01 | Người dùng gửi yêu cầu đầy đủ | Có mã duy nhất, người gửi đúng phiên đăng nhập và mốc bắt đầu SLA |
| AC-02 | Thiếu nội dung hoặc dịch vụ không tồn tại | Báo lỗi dễ hiểu, không tạo ticket không hợp lệ |
| AC-03 | Người dùng truy cập ticket người khác qua URL/API | Backend từ chối, không trả nội dung hoặc tệp |
| AC-04 | Quản lý phân công cho nhân viên IT | Lưu người phụ trách và lịch sử; chỉ nhân viên hợp lệ được chọn |
| AC-05 | Kỹ thuật viên chuyển trạng thái sai thứ tự | Backend từ chối, dữ liệu cũ không bị thay đổi một phần |
| AC-06 | Ghi chú nội bộ được thêm | Người dùng không đọc được; không được tính là phản hồi SLA |
| AC-07 | Hai nhân viên cùng cập nhật một ticket | Có phát hiện xung đột và hướng dẫn tải lại; không ghi đè im lặng |
| AC-08 | Ticket chờ người dùng rồi có phản hồi | Chỉ tạm dừng SLA xử lý; tiếp tục đúng thời gian, không bỏ lịch sử |
| AC-09 | Ticket vượt hạn phản hồi hoặc xử lý | Hiển thị đúng loại vi phạm; không che vi phạm khi đổi trạng thái |
| AC-10 | IT hoàn tất một incident | Có kết quả và nguyên nhân; người gửi có thể xác nhận/mở lại |
| AC-11 | Ticket được mở lại | Giữ lịch sử, vi phạm và ngân sách SLA; không reset để làm đẹp báo cáo |
| AC-12 | Gửi đánh giá khi chưa xử lý hoặc không phải người gửi | Backend từ chối; điểm 1–5 được kiểm tra |
| AC-13 | Báo cáo chứa ticket tạo trước kỳ nhưng chưa xong | Backlog vẫn tính đúng; thống kê yêu cầu mới không bị lẫn |
| AC-14 | Xuất báo cáo | Đúng bộ lọc/phạm vi quyền; định dạng tiếng Việt và tránh formula injection |
| AC-15 | Đổi chính sách SLA | Ticket cũ vẫn đối chiếu được chính sách và các lần thay đổi |
| AC-16 | Đăng xuất/hết hạn phiên | Phiên cũ không truy cập được dữ liệu được bảo vệ |
| AC-17 | Upload/tải tệp | Giới hạn được thực thi; quyền tải kế thừa ticket; tên tệp không điều khiển đường dẫn |
| AC-18 | Sao lưu và khôi phục | CSDL, metadata và tệp khớp; có kiểm tra phục hồi thực tế |

## Chất lượng cần kiểm tra

- **Tính đúng nghiệp vụ:** SLA sát ranh giới thời gian, lịch nghỉ, tạm dừng nhiều lần, mở lại, đổi ưu tiên và hủy.
- **Phân quyền:** từng vai trò, truy cập trực tiếp API, tệp, ghi chú nội bộ và báo cáo.
- **Giao diện:** tiếng Việt, bàn phím, nhãn, focus, bảng trên màn hình nhỏ, trạng thái lỗi/trống/tải.
- **Dữ liệu và đồng thời:** transaction rollback, khóa ngoại, chống gửi lặp và xung đột chỉnh sửa.
- **Hợp đồng API:** DTO từ chối dữ liệu sai kiểu/trường không được phép; response đúng phạm vi quyền và khớp OpenAPI. Dự kiến dùng Jest, @nestjs/testing và Supertest cho backend; kiểm thử transaction và đồng thời trên PostgreSQL thử nghiệm.
- **Vận hành:** log, theo dõi lỗi, migration, backup/restore và quy trình rollback khi phát hành.
- **Hiệu năng:** đo theo tải khảo sát; ghi rõ dữ liệu thử, môi trường, phân vị thời gian đáp ứng và tỷ lệ lỗi.

## Các quyết định còn mở

1. Với hướng TypeScript + Node.js + NestJS đã chọn, đội cần bổ sung năng lực nào về NestJS, Prisma, kiểm thử và vận hành? Ai chịu trách nhiệm bảo trì và cập nhật dependency?
2. Tổ chức hỗ trợ giờ hành chính hay 24/7? Ai trực và nhận escalation?
3. Đánh giá có được sửa không, sửa trong bao lâu và xử lý thế nào khi ticket mở lại?
4. Người dùng có được xem yêu cầu của cả phòng ban không, hay chỉ của mình?
5. Yêu cầu nào phải được duyệt? Thẩm quyền duyệt có theo phòng ban, chi phí hay loại dữ liệu?
6. Tệp được phép tải lên, dung lượng, thời hạn lưu và phạm vi dữ liệu nhạy cảm?
7. Hệ thống sẽ đặt trên máy chủ nội bộ hay cloud? Có DB/SSO/storage sẵn không?
8. Mục tiêu khôi phục dữ liệu, thời gian gián đoạn chấp nhận được và đơn vị chịu trách nhiệm vận hành?

MVP chốt giả định: 24/7, người gửi xem ticket của mình, IT/manager theo nhóm; CSAT sửa được với lịch sử revision và vô hiệu hóa đánh giá chu kỳ cũ khi mở lại; PNG/JPG/PDF/TXT tối đa 5 MB/tệp và 10 tệp/ticket. Các câu hỏi về tải, retention, hạ tầng, tích hợp và mục tiêu khôi phục vẫn cần tổ chức xác nhận trước vận hành thật.
