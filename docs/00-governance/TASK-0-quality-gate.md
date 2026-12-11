# TASK-0 — Quality gate và khả năng truy vết

## Mục tiêu

Thiết lập các kiểm tra lặp lại được trước khi thay thế bất kỳ luồng mock nào, đồng thời bảo vệ phạm vi 100 màn Figma.

## Thay đổi

- Thêm ESLint cấu hình Expo 58 và script `npm run lint`.
- Thêm Jest Expo + React Native Testing Library và script `npm run test`.
- Thêm test bất biến cho registry: 100 screen ID duy nhất, chỉ số liên tiếp 1–100.
- Bổ sung `expo-asset`, dependency SDK 58 cần để test tải icon library.
- Sửa các lỗi lint hiện hữu, không đổi hành vi màn hình.

## Tiêu chí nghiệm thu

- [x] `npm run test` chạy và pass.
- [x] `npx tsc --noEmit` pass.
- [x] `npm run lint` pass, không warning/error.
- [x] `git diff --check` pass.
- [x] Test chứng minh registry vẫn có đúng 100 màn, mỗi ID chỉ một lần và thứ tự 1–100.

## Bằng chứng (11/12/2026 ICT)

| Command | Kết quả |
|---|---|
| `npm run test` | 1 suite / 1 test pass |
| `npx tsc --noEmit` | exit 0 |
| `npm run lint` | exit 0 |
| `git diff --check` | exit 0 |

## Ràng buộc cho các task sau

Mỗi task phải cập nhật RTM, thêm hoặc mở rộng test tương ứng, chạy lại cả bốn checks trên và không được chuyển task nếu một mục không đạt.
