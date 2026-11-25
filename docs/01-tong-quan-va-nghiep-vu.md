# Tổng quan hệ thống và phân tích nghiệp vụ

Tài liệu đề xuất — 25/11/2026. Chưa có khảo sát tổ chức, dữ liệu vận hành thực tế hoặc phần mềm được nghiệm thu.

## Mục tiêu và phạm vi

Xây dựng một đầu mối tiếp nhận yêu cầu hỗ trợ CNTT, kiểm soát tiến độ xử lý và biến lịch sử hỗ trợ thành thông tin phục vụ quản lý.

Ba nhóm giá trị cần đạt:

- **Đối với người dùng:** dễ gửi yêu cầu, biết người phụ trách, có thông tin tiến độ và nơi phản hồi.
- **Đối với IT:** có hàng đợi công việc, ưu tiên rõ ràng, tránh bỏ sót, chuyển giao có lịch sử.
- **Đối với quản lý:** biết điểm nghẽn, nhóm sự cố thường gặp, mức đáp ứng SLA và chất lượng phục vụ.

Phạm vi trọng tâm là **Incident Management** và **Service Request Management**. Problem Management, Change Management và CMDB chỉ là hướng mở rộng; không gọi bản đầu là triển khai toàn bộ ITIL hoặc đạt chứng nhận ITIL.

Atlassian phân biệt service request là nhu cầu cung cấp dịch vụ mới với incident là gián đoạn ngoài dự kiến; đây là căn cứ cho việc phân loại riêng trong đề tài. Quy trình cụ thể bên dưới là thiết kế đề xuất của dự án. [Nguồn khái niệm](https://www.atlassian.com/itsm/service-request-management).

Ví dụ:

- **Incident:** mạng bị mất kết nối, phần mềm nghiệp vụ lỗi, máy in ngừng hoạt động.
- **Service Request:** cấp tài khoản, cài phần mềm, cấp quyền truy cập, đề nghị thiết bị.
- **Problem, mở rộng:** nhiều incident cùng nguyên nhân; lập hồ sơ nguyên nhân gốc và biện pháp ngăn tái diễn.
- **Change, mở rộng:** thay đổi có ảnh hưởng dịch vụ; cần đánh giá rủi ro, kế hoạch và phê duyệt riêng.

## Tác nhân và phân quyền dự kiến

| Tác nhân | Công việc chính | Giới hạn cần thiết |
|---|---|---|
| Người dùng/nhân viên | Gửi, xem, bổ sung thông tin, xác nhận, mở lại và đánh giá yêu cầu của mình | Không xem ticket người khác hoặc ghi chú nội bộ; không tự đổi ưu tiên đã xác minh |
| Kỹ thuật viên IT | Nhận việc, trao đổi, xử lý, ghi nguyên nhân và kết quả | Sửa yêu cầu được giao/thuộc hàng đợi được cấp quyền; chuyển giao theo quy tắc |
| Quản lý IT | Phân công, điều phối, xử lý escalations, xem báo cáo trong phạm vi quản lý | Không tự ý sửa đánh giá của người dùng; thay đổi SLA phải có lịch sử |
| Quản trị hệ thống | Quản lý tài khoản, vai trò, danh mục và cấu hình | Quyền vận hành kỹ thuật không mặc nhiên đồng nghĩa được đọc mọi nội dung nhạy cảm |
| Người phê duyệt, mở rộng | Duyệt yêu cầu cấp quyền, giấy phép hoặc thiết bị | Chỉ duyệt yêu cầu thuộc thẩm quyền; lưu kết quả và lý do |

Một người có thể được gán nhiều vai trò. Quyền cần được kiểm tra theo **hành động + đối tượng + phạm vi**, không chỉ ẩn nút trên frontend.

## Các phân hệ chức năng

### 1. Cổng yêu cầu của người dùng

- Chọn dịch vụ và loại yêu cầu; nhập tiêu đề, mô tả, phạm vi ảnh hưởng, mức khẩn cấp.
- Đính kèm ảnh chụp lỗi hoặc tài liệu minh chứng trong giới hạn được cấu hình.
- Nhận mã ticket duy nhất; xem trạng thái, người xử lý, phản hồi và thời hạn.
- Tìm kiếm, lọc các yêu cầu của mình theo thời gian, dịch vụ và trạng thái.
- Bổ sung thông tin; xác nhận đã khắc phục; đề nghị mở lại; đánh giá sau xử lý.

### 2. Tiếp nhận và phân loại

- Hàng đợi yêu cầu mới/chưa phân công.
- Phân loại Incident hoặc Service Request; gắn dịch vụ, nhóm và danh mục nguyên nhân khi xác định được.
- Kiểm tra thông tin thiếu, nhận diện khả năng trùng yêu cầu, liên kết các yêu cầu cùng một sự cố lớn.
- Xác minh mức ảnh hưởng/khẩn cấp và mức ưu tiên. Việc gộp ticket tự động là phần mở rộng.

### 3. Điều phối và xử lý

- Giao nhóm, giao kỹ thuật viên; kỹ thuật viên nhận ticket từ hàng đợi được phép.
- Ghi nhận các lần chuyển giao, người bàn giao, người nhận và lý do.
- Phản hồi công khai cho người dùng; ghi chú nội bộ chỉ cho IT được cấp quyền.
- Chuyển trạng thái theo workflow; ghi kết quả và nguyên nhân trước khi hoàn tất.
- Theo dõi số việc đang mở theo người/nhóm để hỗ trợ phân công; chưa tự động kết luận năng suất cá nhân chỉ từ số lượng ticket.

### 4. SLA và escalation

- Theo dõi hai đồng hồ: phản hồi đầu tiên và hoàn tất xử lý.
- Hiển thị thời gian còn lại, sắp quá hạn, quá hạn và tạm dừng.
- Phân cấp P1–P4; lựa chọn chính sách theo dịch vụ/ưu tiên.
- Lưu sự kiện bắt đầu, tạm dừng, tiếp tục, kết thúc và vi phạm.
- Trong MVP: danh sách cảnh báo trên giao diện. Khi mở rộng: gửi thông báo tự động, nhắc việc và chuyển cấp quản lý.

### 5. Đánh giá và cải tiến

- Người gửi chấm 1–5 sao và ghi nhận xét sau khi IT hoàn tất.
- Một đánh giá hiệu lực cho một ticket; chỉnh sửa/mở lại cần có lịch sử, không âm thầm ghi đè.
- Phân tích điểm hài lòng và tỷ lệ có phản hồi; xử lý các đánh giá thấp.
- Phân biệt “đã xử lý” với “đã đóng”: người dùng còn có bước xác nhận kết quả.

### 6. Báo cáo và quản trị

- Khối lượng yêu cầu/sự cố theo kỳ, dịch vụ, phòng ban, nhóm xử lý và mức ưu tiên.
- Backlog, tuổi ticket, thời gian phản hồi, thời gian xử lý và tỷ lệ vi phạm.
- Nguyên nhân phổ biến, tỷ lệ mở lại, mức hài lòng và tỷ lệ tham gia đánh giá.
- Xuất CSV/Excel theo đúng phạm vi dữ liệu của người xuất.
- Quản lý danh mục dịch vụ, nhóm IT, tài khoản, vai trò và phiên bản chính sách SLA.

### 7. Phần mở rộng

- **Kho tri thức:** hướng dẫn tự phục vụ, tìm kiếm bài viết, chuyển cách khắc phục thành bài hướng dẫn được duyệt.
- **Phê duyệt điện tử:** cấp quyền/thiết bị/phần mềm; quy trình một hoặc nhiều cấp tùy tổ chức.
- **Email, Teams hoặc kênh tương đương:** gửi thông báo hoặc nhận yêu cầu từ hệ thống ngoài.
- **SSO:** đăng nhập bằng tài khoản tổ chức qua OIDC/SAML tùy hệ thống danh tính.
- **Tài sản/CMDB:** liên kết ticket với thiết bị, phần mềm, dịch vụ và đơn vị sử dụng.
- **Problem/Change Management:** quản lý nguyên nhân gốc, thay đổi và đánh giá sau thay đổi.
- **Gợi ý tự động/AI:** chỉ xem xét sau khi có dữ liệu đủ tốt; không là điều kiện của MVP.

## Workflow đề xuất

```mermaid
stateDiagram-v2
    [*] --> Moi
    state "Mới gửi" as Moi
    state "Đã tiếp nhận" as TiepNhan
    state "Đã phân công" as PhanCong
    state "Đang xử lý" as XuLy
    state "Chờ người dùng" as ChoNguoiDung
    state "Đã xử lý" as DaXuLy
    state "Đã đóng" as Dong
    state "Đã hủy" as Huy
    Moi --> TiepNhan: IT kiểm tra và phân loại
    TiepNhan --> PhanCong: Giao người phụ trách
    PhanCong --> XuLy: Bắt đầu xử lý
    XuLy --> ChoNguoiDung: Gửi yêu cầu bổ sung
    ChoNguoiDung --> XuLy: Người dùng phản hồi
    XuLy --> DaXuLy: Có kết quả và nguyên nhân
    DaXuLy --> Dong: Người dùng xác nhận
    DaXuLy --> XuLy: Mở lại, nêu lý do
    Moi --> Huy: Người gửi hủy
    TiepNhan --> Huy: IT xác nhận yêu cầu không còn cần
    PhanCong --> Huy: Quản lý cho phép và nêu lý do
    XuLy --> Huy: Quản lý cho phép và nêu lý do
    ChoNguoiDung --> Huy: Quản lý cho phép và nêu lý do
    Dong --> [*]
    Huy --> [*]
```

Quy tắc đi kèm:

- Ticket phải có người phụ trách trước khi chuyển sang xử lý.
- Chỉ chuyển sang chờ người dùng sau khi đã gửi câu hỏi cụ thể; không dùng trạng thái này để né SLA.
- Kết quả xử lý và nguyên nhân bắt buộc với incident; service request ghi kết quả cung cấp dịch vụ, không buộc gán “nguyên nhân sự cố”.
- Ticket đã đóng không sửa nội dung lịch sử; phát sinh mới tạo ticket liên quan. Có thể bổ sung một cơ chế mở lại ticket đã đóng sau khi tổ chức thống nhất quy định.
- Mọi thay đổi quan trọng cần actor, thời điểm, giá trị cũ/mới và lý do khi thích hợp.
- MVP chỉ **theo dõi yêu cầu cấp quyền**. Việc cấp quyền thực tế vẫn theo quy trình phê duyệt hiện có, có bằng chứng trước khi IT thực hiện. Tự cấp quyền và workflow duyệt điện tử chưa nằm trong MVP.

## Ưu tiên và SLA minh họa

SLA là thỏa thuận cần đo được; thời gian phản hồi và thời gian giải quyết là hai chỉ số khác nhau. Các số bên dưới là **đề xuất minh họa của dự án**, không phải mức bắt buộc của ITIL hoặc cam kết đã được tổ chức phê duyệt. [Tham khảo về SLA](https://www.atlassian.com/itsm/service-request-management/slas).

Ma trận ưu tiên đề xuất:

| Ảnh hưởng / Khẩn cấp | Cao: công việc bị dừng | Vừa: có cách làm tạm | Thấp: có thể lên lịch |
|---|---|---|---|
| Cao: toàn tổ chức/dịch vụ trọng yếu | P1 | P2 | P3 |
| Vừa: một phòng ban/nhóm | P2 | P3 | P3 |
| Thấp: một người/phạm vi nhỏ | P3 | P3 | P4 |

Mục tiêu thời gian để thảo luận:

| Ưu tiên | Phản hồi đầu tiên | Xử lý | Ví dụ |
|---|---|---|---|
| P1 — Nghiêm trọng | 15 phút | 4 giờ | Dịch vụ trọng yếu ngừng hoạt động trên diện rộng |
| P2 — Cao | 1 giờ | 8 giờ | Một phòng ban bị gián đoạn công việc |
| P3 — Thông thường | 4 giờ | 24 giờ | Lỗi có giải pháp tạm thời |
| P4 — Thấp | 8 giờ | 48 giờ | Yêu cầu ít khẩn cấp, có thể lên lịch |

Để tránh nhập nhằng, bộ số minh họa này dùng đồng hồ **24/7**. Nếu tổ chức chọn giờ hành chính, phải có lịch hỗ trợ, múi giờ và ngày nghỉ; “24 giờ SLA” khi đó không đồng nghĩa 24 giờ lịch. Không chốt SLA trước khi biết năng lực đáp ứng của IT.

Quy tắc tính đề xuất:

1. Bắt đầu SLA khi hệ thống tiếp nhận ticket hợp lệ, không chờ đến lúc nhân viên nhận việc.
2. Phản hồi đầu tiên là phản hồi công khai có ý nghĩa từ IT; email xác nhận tự động, ghi chú nội bộ và phản hồi của chính người gửi không được tính.
3. SLA phản hồi không tạm dừng vì chuyển trạng thái chờ người dùng.
4. SLA xử lý được tạm dừng trong khoảng chờ người dùng hợp lệ; lưu đầy đủ thời gian và lý do.
5. Khi IT đánh dấu đã xử lý, dừng đồng hồ xử lý. Nếu mở lại, tiếp tục ngân sách thời gian còn lại, không cấp mới toàn bộ SLA. Khoảng chờ xác nhận từ lần đã xử lý trước đến lúc mở lại được ghi nhận riêng.
6. Giữ lịch sử các lần xử lý, mở lại và vi phạm. Vi phạm đã xảy ra không bị xóa khỏi báo cáo bởi thao tác đổi ưu tiên hay mở lại.
7. Lưu snapshot/version chính sách áp dụng. Thay đổi chính sách không hồi tố âm thầm cho ticket cũ; ngoại lệ phải do quản lý chấp thuận và có lý do.
8. Cảnh báo sắp hạn có thể ở mức đã dùng 80% ngân sách, là ngưỡng đề xuất cần cấu hình; không dùng một ngưỡng phút cố định cho mọi ưu tiên.

## Các màn hình chính

- **Người dùng:** đăng nhập, chọn dịch vụ, tạo yêu cầu, danh sách của tôi, chi tiết/trao đổi, xác nhận và đánh giá.
- **Kỹ thuật viên:** hàng đợi, việc được giao, lọc theo SLA/ưu tiên, chi tiết xử lý và lịch sử.
- **Quản lý:** tổng quan vận hành, phân công, yêu cầu quá hạn, tải công việc và báo cáo.
- **Quản trị:** tài khoản, vai trò, dịch vụ, nhóm, danh mục nguyên nhân và chính sách SLA.

Các màn hình cần trạng thái tải, trống, lỗi, không đủ quyền và xung đột cập nhật; hỗ trợ thao tác bàn phím, tiếng Việt, hiển thị ngày giờ có múi giờ rõ ràng.
