# StudyMate — kịch bản kiểm thử chức năng cơ bản

Ngày chuẩn bị: 2026-12-11. Môi trường này dùng PostgreSQL và dữ liệu QA cục bộ. Các bước trên điện thoại là **kịch bản để người dùng thực hiện**, chưa được đánh dấu pass trước khi có ảnh/video và kết quả thực tế.

## 1. Môi trường và dữ liệu đã chuẩn bị

| Thành phần | Địa chỉ / trạng thái đã kiểm tra |
|---|---|
| PostgreSQL 16 | Docker, cổng `5433`, healthcheck healthy |
| Backend | `http://192.168.1.11:3000/health` trả HTTP 200 |
| Expo Metro | `http://192.168.1.11:8081` trả HTTP 200; `.env` local trỏ API tới `192.168.1.11:3000` |
| Ứng dụng trên điện thoại | Mở `exp://192.168.1.11:8081` trong Expo Go, điện thoại và máy tính cùng Wi-Fi. Chưa có bằng chứng render trên thiết bị. |

Tài khoản QA **chỉ dùng trên PostgreSQL local này**. Email và mật khẩu nằm trong file local được Git bỏ qua: [`.env.qa.local`](../../.env.qa.local). Không đưa file này lên repository.

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Sinh viên | `QA_STUDENT_EMAIL` trong `.env.qa.local` | `QA_PASSWORD` trong `.env.qa.local` |
| Quản trị (`super_admin`) | `QA_ADMIN_EMAIL` trong `.env.qa.local` | `QA_PASSWORD` trong `.env.qa.local` |

Dữ liệu mẫu đã lưu: hồ sơ **QA Student**, môn **QA101 — Mon hoc kiem thu co ban** đã ghi danh cho sinh viên, lịch cá nhân **Lich QA co ban** (tạo vào ngày mai), nhóm **Nhom QA co ban** (mã tham gia `9258C1593A54EF34CC`), bài tập **Bai tap QA co ban** (hạn sau 5 ngày) và tài liệu metadata **Tai lieu QA co ban**. Mã nhóm và ngày lịch là dữ liệu của lần chuẩn bị này; nếu đặt lại DB, tạo dữ liệu mới.

Không dùng tài khoản QA để kiểm tra chức năng xoá tài khoản hoặc xoá toàn bộ dữ liệu mẫu, vì các ca sau phụ thuộc chúng. Với ca tạo mới, dùng tên có hậu tố riêng, ví dụ `QA-{ngày}-{tên}`.

## 2. Cách mở ứng dụng

1. Cài Expo Go trên điện thoại Android/iOS. Kết nối cùng Wi-Fi với máy chạy StudyMate.
2. Mở địa chỉ `exp://192.168.1.11:8081` trong Expo Go. Nếu IP Wi-Fi của máy thay đổi, sửa `EXPO_PUBLIC_API_URL` trong `.env`, khởi động lại Expo và dùng IP mới.
3. Đợi app nạp xong. Nút nổi **`xx/100 · Danh mục`** ở góc dưới mở danh mục; có thể tìm số màn hình hoặc tên màn hình. Việc mở trực tiếp qua danh mục thuận tiện cho QA nhưng không chứng minh đường điều hướng bình thường tới màn hình đó.
4. Mỗi ca: ghi **PASS/FAIL**, thời gian, loại thiết bị, ảnh/video, thông báo lỗi, và thử đóng/mở lại màn hình để xác nhận dữ liệu được tải lại từ API.

Nếu server đã dừng, trong thư mục dự án chạy `docker compose up -d`; trong `backend` chạy `npm run build` rồi thiết lập `DATABASE_URL` từ `backend/.env.example` và chạy `npm start`; ở thư mục gốc chạy `npx expo start --lan --port 8081`. Hai cửa sổ backend và Expo phải tiếp tục mở trong lúc test.

## 3. Ca kiểm thử trên điện thoại

| ID | Màn hình / mục tiêu | Bước thực hiện | Kết quả đạt |
|---|---|---|---|
| T01 | U02 đăng nhập sinh viên | Nhập email/mật khẩu QA sinh viên; bấm đăng nhập; đóng/mở lại app. | Vào U03; trang chủ hiện tên/hồ sơ và dữ liệu QA; phiên đăng nhập được phục hồi, không báo lỗi mạng. |
| T02 | U51/U50 hồ sơ | Từ danh mục mở **51 Chỉnh sửa hồ sơ**; đổi số điện thoại hoặc tên thành giá trị QA mới; bấm **Lưu thay đổi**; mở lại **50 Thông tin cá nhân** và U51. | Giá trị mới còn sau khi mở lại, không chỉ đổi trên giao diện tạm. Chỉ đánh giá tên và số điện thoại; ngày sinh, ảnh và lớp đồng bộ chưa có contract hoàn chỉnh. |
| T03 | U52/U13 môn học | Mở **52 Môn học đã đăng ký**, chọn QA101 rồi xem chi tiết; trở lại danh sách. | QA101 xuất hiện một lần, đúng tên/mã môn; không có lỗi tải API. |
| T04 | U04/U25/U27 lịch | Mở lịch tuần/tháng, tìm **Lich QA co ban** vào ngày mai; mở **27 Thêm lịch cá nhân**, tạo lịch mới với giờ kết thúc sau giờ bắt đầu; quay lại lịch, mở lại màn hình. | Lịch mới xuất hiện và còn sau khi tải lại. Trường địa điểm mẫu trên U27 không phải bằng chứng đã lưu DB. |
| T05 | U10/U31/U35 nhóm | Mở danh sách nhóm, chọn **Nhom QA co ban**; mở chat U35 và gửi một câu có hậu tố riêng; rời màn hình rồi vào lại. Có thể tạo nhóm mới ở U31. | Nhóm và tin chat vẫn hiển thị sau tải lại; nhóm mới có mã tham gia riêng. Trường môn/hạn chính/quyền tham gia mẫu ở U31 chưa được coi là đã lưu. Chat hiện cần tải lại, chưa realtime. |
| T06 | U12/U43/U07 bài tập | Tìm **Bai tap QA co ban** trong deadline hoặc việc của tôi; mở chi tiết U07; bấm bắt đầu làm bài; tải lại chi tiết. | Bài tập của QA101 có hạn sau 5 ngày; trạng thái chuyển thành `draft` và còn sau tải lại. Nộp nội dung tệp thật chưa hỗ trợ; không coi nút mock là upload thành công. |
| T07 | U08/U14/U46 tài liệu | Mở tài liệu, chọn **Tai lieu QA co ban**; đánh dấu lưu; mở **46 Tài liệu đã lưu**; mở lại sau khi thoát màn hình. | Metadata tài liệu và bookmark còn sau tải lại. Nút tải chỉ trả tệp mẫu qua mock adapter, không phải byte tệp được lưu trên S3. |
| T08 | U55 giao diện | Mở **55 Ngôn ngữ & giao diện**; chọn Tối, chuyển qua U03/U10/U50; đóng/mở lại app; đổi lại Sáng hoặc Tự động. | Nền, chữ, ô nhập, thẻ và thanh trạng thái đổi theo chế độ; lựa chọn còn sau mở lại. Chụp ảnh màn sáng và tối để kiểm tra tương phản trực quan. |
| T09 | U58 phản hồi | Mở **58 Gửi phản hồi**; nhập nội dung QA có hậu tố riêng và gửi; sau đó đăng nhập admin và kiểm tra danh sách phản hồi A91–A93. | Phản hồi xuất hiện trong phía quản trị với nội dung đúng. Ảnh đính kèm và email trả lời ngoài hệ thống chưa hoạt động thật. |
| T10 | A61/A64/A67 quản trị | Đăng xuất sinh viên; vào **61 Đăng nhập quản trị** bằng tài khoản QA admin; mở **64 Tổng quan**, **67 Quản lý người dùng** và tìm QA student. | Admin vào được màn tổng quan và thấy tài khoản QA student. Không thử khóa/xóa tài khoản QA gốc. A62 2FA là tính năng chưa có adapter, không nhập mã mẫu để coi là xác thực thật. |
| T11 | A74/A75 môn học admin | Với admin, mở **74 Quản lý môn học**, kiểm tra QA101; mở **75 Thêm môn học**, tạo `QA-{ngày}` với tên/mô tả và số tín chỉ hợp lệ; quay lại danh sách và tải lại. | Môn mới còn trong danh sách sau tải lại; form báo lỗi khi mã/tên thiếu hoặc tín chỉ ngoài khoảng hợp lệ. |
| T12 | Phân quyền / lỗi mạng | Với sinh viên, mở thử màn admin qua danh mục; tắt Wi-Fi tạm thời và tải lại một màn API; bật Wi-Fi và thử lại. | API admin từ chối quyền sinh viên; màn dữ liệu hiển thị lỗi/tải lại thay vì báo dữ liệu giả là thành công. Danh mục QA hiện vẫn cho mở khung màn admin, nên đánh giá quyền qua dữ liệu/hành động API, không qua khả năng nhìn thấy màn. |

## 4. Ca đăng ký tài khoản mới (tách khỏi dữ liệu QA gốc)

**T13 — U19 → U21 → U02 → U24:** Chọn email mới chưa từng dùng, mật khẩu ít nhất 12 ký tự. Đăng ký; ở môi trường development API trả mã xác minh và app đưa vào bước U21. Xác minh rồi đăng nhập, hoàn tất hồ sơ. Đạt khi đăng nhập được sau xác minh và hồ sơ còn sau tải lại. Form U21 ghi “mã 6 số” nhưng backend local hiện cấp mã token dài; đây là điểm cần ghi lỗi UX nếu người test thấy không rõ cách xác minh. Họ tên nhập ở U19 chưa tự lưu vào profile; cần nhập/lưu ở bước hồ sơ.

## 5. Bằng chứng tự động đã có và giới hạn

Smoke HTTP trực tiếp trong lần chuẩn bị: đăng ký/xác minh 2 tài khoản; đăng nhập đúng vai trò student/super_admin; lưu/đọc profile; tạo môn + ghi danh + đọc danh sách sinh viên; tạo/đọc nhóm; tạo/đọc lịch cá nhân; tạo/đọc bài tập; tạo/đọc metadata tài liệu mock; sinh viên gọi API admin nhận `403`; mật khẩu sai nhận `401`; đăng ký dữ liệu sai nhận `400`. Truy vấn PostgreSQL xác nhận 2 account QA, 1 profile QA, 1 course QA và 1 group QA được lưu. Health backend và HTTP Metro qua Wi-Fi IP đều trả 200; Android Metro bundle trả 200.

Các bước T01–T13 **chưa được thực hiện trên điện thoại trong lần chuẩn bị này**, nên để trạng thái `NOT RUN` cho tới khi người dùng ghi kết quả. Các thành phần storage binary, email/push, SSO, MFA, backup và realtime thuộc [ADVANCED-MOCKED.md](../01-requirements/ADVANCED-MOCKED.md).

## 6. Mẫu ghi lỗi

`ID ca | PASS/FAIL | thiết bị + OS | giờ | bước xảy ra lỗi | kết quả thực tế | kết quả mong đợi | ảnh/video | log backend/Expo`

Khi báo lỗi, ghi thêm email QA sử dụng và tên bản ghi QA mới. Không gửi mật khẩu hoặc access token trong ảnh/log chia sẻ.
