# StudyMate — VKU Student & Admin Portal (Frontend)

Ứng dụng mobile **StudyMate (Cổng sinh viên VKU)** xây dựng bằng **React Native + Expo (TypeScript)**, chạy trực tiếp trên **Expo Go** với đầy đủ **100 màn hình** (60 màn hình Sinh viên + 40 màn hình Quản trị).

## 1. Cài đặt & Chạy thử (Expo Go)

```bash
npm install
cp .env.example .env   # cấu hình URL backend khi tích hợp
npx expo start
```

Quét mã QR bằng app **Expo Go** (Android / iOS).  
Trong app có nút nổi **`01/100 · Danh mục`** ở góc dưới bên phải để tìm kiếm và nhảy nhanh tới bất kỳ màn hình nào trong 100 màn hình.

## 2. Cấu trúc thư mục

```text
├── App.tsx                         # Entry point (SafeAreaProvider + NavigationProvider)
├── app.json                        # Cấu hình Expo app
├── .env.example                    # Biến môi trường mẫu (EXPO_PUBLIC_API_URL)
└── src/
    ├── theme/tokens.ts             # Bảng màu, spacing, radius, shadows
    ├── types/models.ts             # TypeScript interfaces cho toàn bộ domain models
    ├── services/api.ts             # API client mẫu sẵn sàng nối REST Backend
    ├── data/mockData.ts            # Dữ liệu mẫu VKU (hồ sơ, nhóm SM-892, admin)
    ├── navigation/
    │   ├── types.ts                # Union type ScreenId (1..100)
    │   └── NavigationContext.tsx   # Router state, history, demo interactive state
    ├── components/
    │   ├── ui.tsx                  # UI primitives (ScreenShell, Card, Inputs, Modals...)
    │   └── ScreenDirectoryModal.tsx# Drawer tìm kiếm & điều hướng nhanh 100 màn hình
    ├── registry/screens.ts         # Registry ánh xạ 100 màn hình theo thứ tự 1..100
    └── screens/
        ├── user/                   # 60 màn hình Sinh viên (1–60)
        │   ├── CoreScreens.tsx         (1–18)
        │   ├── AuthScreens.tsx         (19–24)
        │   ├── ScheduleScreens.tsx     (25–30)
        │   ├── GroupScreens.tsx        (31–37)
        │   ├── TaskScreens.tsx         (38–43)
        │   ├── DocumentScreens.tsx     (44–49)
        │   ├── ProfileScreens.tsx      (50–56)
        │   └── HelpStateScreens.tsx    (57–60)
        └── admin/                  # 40 màn hình Quản trị (61–100)
            ├── AdminDashboardScreens.tsx (61–66)
            ├── AdminUserScreens.tsx      (67–73)
            ├── AdminAcademicScreens.tsx  (74–80)
            ├── AdminOpsScreens.tsx       (81–87)
            ├── AdminCommsScreens.tsx     (88–93)
            └── AdminSystemScreens.tsx    (94–100)
```

## 3. Hướng dẫn cho team Backend

1. **Models**: Xem [src/types/models.ts](src/types/models.ts) để đối chiếu payload/response chuẩn cho User, Course, StudyGroup, TaskItem, DocumentItem, ExamItem, AdminOverviewStats.
2. **API Client**: Xem [src/services/api.ts](src/services/api.ts) — các nhóm endpoint chính:
   - `/auth/*`: Đăng nhập, SSO VKU, Đăng ký, OTP 6 số, Đặt lại mật khẩu, 2FA Admin
   - `/schedule`, `/exams`: Thời khóa biểu tuần/tháng, lịch cá nhân, lịch thi
   - `/groups`, `/groups/:code/tasks`: Tạo/tham gia nhóm bằng mã (`SM-892`), Kanban, Chat, Báo cáo tiến độ
   - `/documents`: Upload, thư mục môn học, chia sẻ quyền truy cập, kiểm duyệt tài liệu (Admin)
   - `/admin/*`: Thống kê tổng quan, quản lý user/CSV import, phân quyền, môn học/lớp học phần, gửi thông báo, phản hồi, audit logs, đồng bộ SSO & backup.
3. **Kiểm tra trước khi push**:
   ```bash
   npx tsc --noEmit
   ```
