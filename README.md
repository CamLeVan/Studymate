# StudyMate — VKU Student & Admin Portal

Ứng dụng mobile **StudyMate (Cổng sinh viên & Quản trị VKU)** xây dựng bằng **React Native + Expo (TypeScript)** với **100 màn hình** (60 màn hình Sinh viên + 40 màn hình Quản trị) kết nối **Backend Fastify + PostgreSQL** (`backend/`).

> Trạng thái tích hợp từng màn hình xem tại [RTM](docs/01-requirements/RTM.md). Các tích hợp ngoài còn ở trạng thái mock (SSO VKU, MFA/FaceID, lưu trữ file vật lý S3, email/push thật, sao lưu tự động) xem tại [ADVANCED-MOCKED.md](docs/01-requirements/ADVANCED-MOCKED.md).

---

## 1. Yêu cầu môi trường (Prerequisites)

- **Node.js** `>= 20` (khuyến nghị Node 20 LTS hoặc 22/24)
- **Docker Desktop** (để chạy PostgreSQL 16, Redis, MinIO, Mailpit qua `docker compose`)
- **Thiết bị test** (chọn 1 trong 2):
  - **Điện thoại thật (Android / iOS):** cài app **Expo Go** từ CH Play / App Store (cùng Wi-Fi với máy tính).
  - **Máy ảo Android:** Android Studio + Android Emulator (Android 14/15).

---

## 2. Cài đặt & chạy toàn bộ dự án (từ đầu)

### Bước 1: Clone repository
```bash
git clone https://github.com/CamLeVan/Studymate.git
cd Studymate
```

### Bước 2: Khởi động hạ tầng (PostgreSQL, Redis, MinIO, Mailpit)
```bash
docker compose up -d
```
Kiểm tra các container đã lên (`healthy`):
```bash
docker compose ps
```
> PostgreSQL chạy ở cổng **`5433`** trên máy host (`studymate` / `studymate_local_only`, DB `studymate`).

### Bước 3: Cài đặt, khởi tạo dữ liệu QA & chạy Backend
```bash
cd backend
npm install
```
Tạo file cấu hình `backend/.env` từ file mẫu:
- **macOS / Linux / Git Bash:** `cp .env.example .env`
- **Windows PowerShell:** `Copy-Item .env.example .env`

Tạo tài khoản & dữ liệu mẫu cho QA (chỉ dùng cho môi trường local, chạy lại nhiều lần không bị trùng):
```bash
npm run seed:qa
```
Khởi chạy Backend (tự động chạy toàn bộ 21 migration PostgreSQL):
```bash
npm run dev
```
Kiểm tra backend đã sẵn sàng: mở `http://localhost:3000/health` → trả về `{"status":"ok","service":"studymate-backend"}`.

*(Giữ cửa sổ terminal Backend này mở.)*

### Bước 4: Cài đặt & chạy Frontend (Mobile App)
Mở **terminal thứ 2** tại thư mục gốc của dự án:
```bash
npm install
```
Tạo file `.env` ở thư mục gốc từ `.env.example`:
- **macOS / Linux / Git Bash:** `cp .env.example .env`
- **Windows PowerShell:** `Copy-Item .env.example .env`

Mở file `.env` và chỉnh dòng `EXPO_PUBLIC_API_URL` **đúng với thiết bị bạn test**:

| Thiết bị test | Giá trị `EXPO_PUBLIC_API_URL` trong `.env` |
|---|---|
| **Android Emulator** | `http://10.0.2.2:3000/api/v1` |
| **iOS Simulator (macOS)** | `http://localhost:3000/api/v1` |
| **Điện thoại thật (cùng Wi-Fi)** | `http://<IP-LAN-máy-bạn>:3000/api/v1` *(ví dụ `http://192.168.1.11:3000/api/v1`)* |

> **Cách xem IP LAN:** Windows chạy `ipconfig` (dòng `IPv4 Address` của Wi-Fi); macOS chạy `ipconfig getifaddr en0`. Nếu dùng Windows, đảm bảo Windows Firewall cho phép cổng `3000` và `8081` trong mạng Private.

Chạy Expo Metro:
```bash
# Nếu dùng Android Emulator / iOS Simulator:
npx expo start

# Nếu dùng điện thoại thật cùng Wi-Fi:
npx expo start --lan

# Nếu khác mạng Wi-Fi (cần mạng internet):
npx expo start --tunnel
```
- Với **Android Emulator:** nhấn phím `a` trong terminal Expo (hoặc mở Expo Go trên máy ảo).
- Với **Điện thoại thật:** mở **Expo Go** và quét mã QR hiển thị trên terminal.

---

## 3. Tài khoản QA & hướng dẫn kiểm thử

Sau khi chạy `npm run seed:qa` ở Bước 3, dùng các tài khoản local sau để đăng nhập:

| Vai trò | Email | Mật khẩu |
|---|---|---|
| **Sinh viên** | `qa.student@local.test` | `StudyMateDemo!2026` |
| **Quản trị (`super_admin`)** | `qa.admin@local.test` | `StudyMateDemo!2026` |

- **Dữ liệu mẫu đã seed sẵn:** hồ sơ `QA Student`, môn học `QA101 — Mon hoc kiem thu co ban` (đã ghi danh), lịch cá nhân `Lich QA co ban`, nhóm `Nhom QA co ban`, bài tập `Bai tap QA co ban`, tài liệu `Tai lieu QA co ban`.
- **Mẹo điều hướng nhanh cho QA:** Trong app luôn có nút nổi **`XX/100 · Danh mục`** ở góc dưới bên phải để tìm theo số màn hình (ví dụ `61` cho Đăng nhập Quản trị, `67` cho Quản lý người dùng, `96` cho Audit/Sao lưu) hoặc tên màn hình.

### Checklist kiểm thử nhanh trên thiết bị / máy ảo
1. **Đăng nhập & bảo mật:** Thử sai mật khẩu (phải bị từ chối) → đăng nhập đúng `qa.student@local.test` → vào trang chủ thấy tên `QA Student`, nhóm, bài tập, thông báo.
2. **Thông báo:** Mở màn Thông báo → chạm vào tiêu đề thông báo để đánh dấu đã đọc → bấm **Xóa** → thoát ra vào lại xác nhận dữ liệu vẫn giữ đúng trạng thái từ DB.
3. **Hồ sơ & giao diện:** Vào **Cá nhân** → mở **Thông tin cá nhân** sửa tên/SĐT rồi lưu → mở **Ngôn ngữ & giao diện** đổi Sáng/Tối và kiểm tra độ tương phản.
4. **Học tập (Lịch / Nhóm / Bài tập / Tài liệu):**
   - Tab **Lịch học:** kiểm tra `Lich QA co ban`, thử thêm lịch cá nhân mới.
   - Tab **Nhóm:** mở `Nhom QA co ban`, gửi tin nhắn chat/tạo task trên bảng Kanban, tải lại xác nhận còn lưu.
   - **Bài tập:** mở `Bai tap QA co ban` từ trang chủ, bấm bắt đầu làm bài (`draft`).
   - Tab **Tài liệu:** mở `Tai lieu QA co ban`, bấm lưu bookmark và kiểm tra lại trong mục tài liệu đã lưu.
5. **Đăng xuất & Cổng Quản trị:**
   - Vào **Cá nhân → Đăng xuất** → xác nhận quay về màn đăng nhập.
   - Mở nút **`Danh mục`** → nhập `61` → chọn **Đăng nhập quản trị** → đăng nhập `qa.admin@local.test` / `StudyMateDemo!2026`.
   - Kiểm tra **Tổng quan (`#64`)**, **Quản lý người dùng (`#67`)**, **Quản lý môn học (`#74`)**, **Gửi thông báo broadcast (`#88`)**, **Cài đặt hệ thống (`#94`)**.
6. **Phân quyền:** Dùng tài khoản Sinh viên thử thao tác trên màn Admin → API phải trả lỗi quyền (`403`), không được ghi dữ liệu.
7. **Kịch bản đầy đủ (T01–T13):** xem [docs/qa/BASIC-FUNCTIONAL-TEST.md](docs/qa/BASIC-FUNCTIONAL-TEST.md).

> **Lưu ý cho QA:** Các tính năng SSO VKU, MFA/2FA, FaceID, upload/download file vật lý S3, gửi email/push thật và sao lưu tự động hiện đang ở trạng thái mock — xem chi tiết tại [docs/01-requirements/ADVANCED-MOCKED.md](docs/01-requirements/ADVANCED-MOCKED.md).

---

## 4. Lệnh kiểm tra chất lượng (Typecheck, Lint, Test)

### Frontend (tại thư mục gốc)
```bash
npx tsc --noEmit          # Typecheck
npx expo lint             # Lint
npm test                  # Jest unit tests
```

### Backend (tại thư mục `backend/`)
```bash
npm run typecheck         # Typecheck
npm run build             # Build TypeScript -> dist/
npm test                  # Unit & HTTP contract tests (bỏ qua 12 bài test Postgres nếu không có DATABASE_URL)
```

Chạy **đầy đủ toàn bộ 31 file / 40 test** (bao gồm 12 test E2E trên PostgreSQL thật — nên dùng DB riêng `studymate_test` để không ảnh hưởng dữ liệu QA):
```powershell
# PowerShell
docker exec studymate-audit-postgres-1 psql -U studymate -d postgres -c "CREATE DATABASE studymate_test"
cd backend
$env:DATABASE_URL="postgres://studymate:studymate_local_only@127.0.0.1:5433/studymate_test"
npm test
```

---

## 5. Xử lý lỗi thường gặp

- **App không gọi được API (`Network request failed`):**
  - Kiểm tra `http://localhost:3000/health` trên trình duyệt máy tính có trả `200` không.
  - Kiểm tra lại `EXPO_PUBLIC_API_URL` trong `.env` (Android Emulator **phải** dùng `10.0.2.2`, không dùng `localhost`; điện thoại thật dùng IP LAN). Sau khi sửa `.env`, tắt và chạy lại `npx expo start -c`.
- **Backend báo `DATABASE_URL is required`:**
  - Chưa tạo `backend/.env` từ `backend/.env.example`.
- **Không kết nối được PostgreSQL (`ECONNREFUSED 127.0.0.1:5433`):**
  - Chạy `docker compose up -d` và đợi vài giây để Postgres khởi động xong.

---

## 6. Cấu trúc thư mục

```text
├── App.tsx                         # Entry point (SafeAreaProvider + NavigationProvider)
├── docker-compose.yml              # PostgreSQL 16 (5433), Redis, MinIO, Mailpit
├── .env.example                    # Biến môi trường mẫu Frontend (EXPO_PUBLIC_API_URL)
├── backend/                        # Backend Modular Monolith (Fastify 5 + PostgreSQL + Zod)
│   ├── migrations/                 # 21 SQL migrations (0001..0021)
│   ├── src/
│   │   ├── main.ts                 # Bootstrap & auto-migrate
│   │   ├── modules/                # identity, profile(s), academic, schedule, groups, documents, assignments, assessments, notifications, admin
│   │   ├── scripts/seed-qa.ts      # Script seed dữ liệu QA local
│   │   └── shared/                 # config, database pool/runner, HTTP app
│   └── test/                       # 31 file test (Vitest + PostgreSQL E2E)
├── docs/                           # Tài liệu quản trị, RTM, kiến trúc & kịch bản QA
└── src/
    ├── theme/                      # Bảng màu, spacing, dark/light theme
    ├── types/models.ts             # TypeScript domain models
    ├── services/api.ts             # REST API client (SecureStore + auto refresh token)
    ├── navigation/                 # ScreenId (1..100) + NavigationContext
    ├── components/                 # UI primitives + ScreenDirectoryModal
    ├── registry/screens.ts         # Registry ánh xạ 100 màn hình (1..100)
    └── screens/
        ├── user/                   # 60 màn hình Sinh viên (1–60)
        └── admin/                  # 40 màn hình Quản trị (61–100)
```
