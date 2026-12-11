import React from 'react';
import { ScreenId, ScreenMeta } from '../navigation/types';
import {
  U01SplashScreen,
  U02LoginScreen,
  U03HomeScreen,
  U04ScheduleWeekScreen,
  U05GroupBoardScreen,
  U06AddTaskScreen,
  U07TaskDetailScreen,
  U08DocumentsScreen,
  U09OnboardingScreen,
  U10GroupsListScreen,
  U11JoinGroupScreen,
  U12DeadlinesScreen,
  U13CourseDetailScreen,
  U14FilePreviewScreen,
  U15GroupMembersScreen,
  U16GroupBoardSyncedScreen,
  U17NotificationsScreen,
  U18ProfileScreen,
} from '../screens/user/CoreScreens';
import {
  U19RegisterScreen,
  U20ForgotPasswordScreen,
  U21VerifyEmailScreen,
  U22ResetPasswordScreen,
  U23AccountSecurityScreen,
  U24CompleteProfileScreen,
} from '../screens/user/AuthScreens';
import {
  U25ScheduleMonthScreen,
  U26ClassDetailScreen,
  U27AddPersonalEventScreen,
  U28ExamsScreen,
  U29ExamDetailScreen,
  U30ScheduleRemindersScreen,
} from '../screens/user/ScheduleScreens';
import {
  U31CreateGroupScreen,
  U32InviteMembersScreen,
  U33GroupSettingsScreen,
  U34GroupActivityScreen,
  U35GroupChatScreen,
  U36ProgressReportScreen,
  U37LeaveGroupModalScreen,
} from '../screens/user/GroupScreens';
import {
  U38EditTaskScreen,
  U39TaskCommentsScreen,
  U40SubmitDraftScreen,
  U41DeleteTaskModalScreen,
  U42TaskFilterScreen,
  U43MyTasksScreen,
} from '../screens/user/TaskScreens';
import {
  U44LectureSlidesScreen,
  U45UploadFileScreen,
  U46SavedDocsScreen,
  U47SearchResultsScreen,
  U48SearchHomeScreen,
  U49ShareDocScreen,
} from '../screens/user/DocumentScreens';
import {
  U50PersonalInfoScreen,
  U51EditProfileScreen,
  U52RegisteredCoursesScreen,
  U53ReminderSettingsScreen,
  U54ChangePasswordScreen,
  U55LanguageThemeScreen,
  U56LogoutModalScreen,
} from '../screens/user/ProfileScreens';
import {
  U57HelpSupportScreen,
  U58SendFeedbackScreen,
  U59OfflineStateScreen,
  U60EmptyGroupsScreen,
} from '../screens/user/HelpStateScreens';
import {
  A61AdminLoginScreen,
  A62Admin2FAScreen,
  A63AdminForgotScreen,
  A64AdminOverviewScreen,
  A65AdminAnalyticsScreen,
  A66AdminExportScreen,
} from '../screens/admin/AdminDashboardScreens';
import {
  A67UsersListScreen,
  A68UserDetailScreen,
  A69AddUserScreen,
  A70ImportUsersScreen,
  A71RolesPermissionsScreen,
  A72LockUserModalScreen,
  A73FilterUsersScreen,
} from '../screens/admin/AdminUserScreens';
import {
  A74CoursesListScreen,
  A75AddCourseScreen,
  A76CourseDetailAdminScreen,
  A77AssignLecturerScreen,
  A78ClassSectionsScreen,
  A79AdminScheduleScreen,
  A80AddSessionScreen,
} from '../screens/admin/AdminAcademicScreens';
import {
  A81AdminExamsScreen,
  A82AdminGroupsScreen,
  A83AdminGroupDetailScreen,
  A84DissolveGroupModalScreen,
  A85AdminDocsScreen,
  A86ModerateDocsScreen,
  A87StorageScreen,
} from '../screens/admin/AdminOpsScreens';
import {
  A88SendBroadcastScreen,
  A89BroadcastHistoryScreen,
  A90NotificationTemplatesScreen,
  A91FeedbackReportsScreen,
  A92FeedbackDetailScreen,
  A93ActivityLogsScreen,
} from '../screens/admin/AdminCommsScreens';
import {
  A94SystemSettingsScreen,
  A95SsoSyncScreen,
  A96BackupRestoreScreen,
  A97AdminsListScreen,
  A98AdminProfileScreen,
  A99AdminChangePasswordScreen,
  A100AdminLogoutModalScreen,
} from '../screens/admin/AdminSystemScreens';

export interface ScreenEntry extends ScreenMeta {
  Component: React.FC;
}

export const SCREEN_REGISTRY: ScreenEntry[] = [
  // USER 1-18
  { index: 1, id: 'u01_splash', title: 'Splash', role: 'user', group: '1–18 · Màn hình gốc', Component: U01SplashScreen },
  { index: 2, id: 'u02_login', title: 'Đăng nhập', role: 'user', group: '1–18 · Màn hình gốc', Component: U02LoginScreen },
  { index: 3, id: 'u03_home', title: 'Trang chủ', role: 'user', group: '1–18 · Màn hình gốc', Component: U03HomeScreen },
  { index: 4, id: 'u04_schedule_week', title: 'Thời khóa biểu (Tuần)', role: 'user', group: '1–18 · Màn hình gốc', Component: U04ScheduleWeekScreen },
  { index: 5, id: 'u05_group_board', title: 'Bảng việc nhóm SM-892', role: 'user', group: '1–18 · Màn hình gốc', Component: U05GroupBoardScreen },
  { index: 6, id: 'u06_add_task', title: 'Thêm nhiệm vụ', role: 'user', group: '1–18 · Màn hình gốc', Component: U06AddTaskScreen },
  { index: 7, id: 'u07_task_detail', title: 'Chi tiết công việc', role: 'user', group: '1–18 · Màn hình gốc', Component: U07TaskDetailScreen },
  { index: 8, id: 'u08_documents', title: 'Tài liệu môn học', role: 'user', group: '1–18 · Màn hình gốc', Component: U08DocumentsScreen },
  { index: 9, id: 'u09_onboarding', title: 'Onboarding', role: 'user', group: '1–18 · Màn hình gốc', Component: U09OnboardingScreen },
  { index: 10, id: 'u10_groups_list', title: 'Nhóm học', role: 'user', group: '1–18 · Màn hình gốc', Component: U10GroupsListScreen },
  { index: 11, id: 'u11_join_group', title: 'Tham gia nhóm', role: 'user', group: '1–18 · Màn hình gốc', Component: U11JoinGroupScreen },
  { index: 12, id: 'u12_deadlines', title: 'Deadline', role: 'user', group: '1–18 · Màn hình gốc', Component: U12DeadlinesScreen },
  { index: 13, id: 'u13_course_detail', title: 'Chi tiết môn học', role: 'user', group: '1–18 · Màn hình gốc', Component: U13CourseDetailScreen },
  { index: 14, id: 'u14_file_preview', title: 'Xem trước tệp', role: 'user', group: '1–18 · Màn hình gốc', Component: U14FilePreviewScreen },
  { index: 15, id: 'u15_group_members', title: 'Thành viên nhóm', role: 'user', group: '1–18 · Màn hình gốc', Component: U15GroupMembersScreen },
  { index: 16, id: 'u16_group_board_synced', title: 'Bảng việc đã đồng bộ (80%)', role: 'user', group: '1–18 · Màn hình gốc', Component: U16GroupBoardSyncedScreen },
  { index: 17, id: 'u17_notifications', title: 'Thông báo', role: 'user', group: '1–18 · Màn hình gốc', Component: U17NotificationsScreen },
  { index: 18, id: 'u18_profile', title: 'Cá nhân', role: 'user', group: '1–18 · Màn hình gốc', Component: U18ProfileScreen },

  // USER 19-24
  { index: 19, id: 'u19_register', title: 'Đăng ký', role: 'user', group: 'A · Đăng ký & xác thực (19–24)', Component: U19RegisterScreen },
  { index: 20, id: 'u20_forgot_password', title: 'Quên mật khẩu', role: 'user', group: 'A · Đăng ký & xác thực (19–24)', Component: U20ForgotPasswordScreen },
  { index: 21, id: 'u21_verify_email', title: 'Xác thực email (OTP)', role: 'user', group: 'A · Đăng ký & xác thực (19–24)', Component: U21VerifyEmailScreen },
  { index: 22, id: 'u22_reset_password', title: 'Đặt lại mật khẩu', role: 'user', group: 'A · Đăng ký & xác thực (19–24)', Component: U22ResetPasswordScreen },
  { index: 23, id: 'u23_account_security', title: 'Bảo mật tài khoản', role: 'user', group: 'A · Đăng ký & xác thực (19–24)', Component: U23AccountSecurityScreen },
  { index: 24, id: 'u24_complete_profile', title: 'Hoàn tất hồ sơ', role: 'user', group: 'A · Đăng ký & xác thực (19–24)', Component: U24CompleteProfileScreen },

  // USER 25-30
  { index: 25, id: 'u25_schedule_month', title: 'Thời khóa biểu (Tháng)', role: 'user', group: 'B · Lịch học & lịch thi (25–30)', Component: U25ScheduleMonthScreen },
  { index: 26, id: 'u26_class_detail', title: 'Chi tiết buổi học', role: 'user', group: 'B · Lịch học & lịch thi (25–30)', Component: U26ClassDetailScreen },
  { index: 27, id: 'u27_add_personal_event', title: 'Thêm lịch cá nhân', role: 'user', group: 'B · Lịch học & lịch thi (25–30)', Component: U27AddPersonalEventScreen },
  { index: 28, id: 'u28_exams', title: 'Lịch thi', role: 'user', group: 'B · Lịch học & lịch thi (25–30)', Component: U28ExamsScreen },
  { index: 29, id: 'u29_exam_detail', title: 'Chi tiết lịch thi', role: 'user', group: 'B · Lịch học & lịch thi (25–30)', Component: U29ExamDetailScreen },
  { index: 30, id: 'u30_schedule_reminders', title: 'Nhắc lịch học & thi', role: 'user', group: 'B · Lịch học & lịch thi (25–30)', Component: U30ScheduleRemindersScreen },

  // USER 31-37
  { index: 31, id: 'u31_create_group', title: 'Tạo nhóm mới', role: 'user', group: 'C · Nhóm & cộng tác (31–37)', Component: U31CreateGroupScreen },
  { index: 32, id: 'u32_invite_members', title: 'Mời thành viên', role: 'user', group: 'C · Nhóm & cộng tác (31–37)', Component: U32InviteMembersScreen },
  { index: 33, id: 'u33_group_settings', title: 'Cài đặt nhóm', role: 'user', group: 'C · Nhóm & cộng tác (31–37)', Component: U33GroupSettingsScreen },
  { index: 34, id: 'u34_group_activity', title: 'Hoạt động nhóm', role: 'user', group: 'C · Nhóm & cộng tác (31–37)', Component: U34GroupActivityScreen },
  { index: 35, id: 'u35_group_chat', title: 'Chat nhóm SM-892', role: 'user', group: 'C · Nhóm & cộng tác (31–37)', Component: U35GroupChatScreen },
  { index: 36, id: 'u36_progress_report', title: 'Báo cáo tiến độ', role: 'user', group: 'C · Nhóm & cộng tác (31–37)', Component: U36ProgressReportScreen },
  { index: 37, id: 'u37_leave_group_modal', title: 'Modal Rời khỏi nhóm', role: 'user', group: 'C · Nhóm & cộng tác (31–37)', Component: U37LeaveGroupModalScreen },

  // USER 38-43
  { index: 38, id: 'u38_edit_task', title: 'Chỉnh sửa việc', role: 'user', group: 'D · Nhiệm vụ (38–43)', Component: U38EditTaskScreen },
  { index: 39, id: 'u39_task_comments', title: 'Bình luận công việc', role: 'user', group: 'D · Nhiệm vụ (38–43)', Component: U39TaskCommentsScreen },
  { index: 40, id: 'u40_submit_draft', title: 'Nộp bản nháp', role: 'user', group: 'D · Nhiệm vụ (38–43)', Component: U40SubmitDraftScreen },
  { index: 41, id: 'u41_delete_task_modal', title: 'Modal Xóa công việc', role: 'user', group: 'D · Nhiệm vụ (38–43)', Component: U41DeleteTaskModalScreen },
  { index: 42, id: 'u42_task_filter', title: 'Bộ lọc công việc', role: 'user', group: 'D · Nhiệm vụ (38–43)', Component: U42TaskFilterScreen },
  { index: 43, id: 'u43_my_tasks', title: 'Việc của tôi', role: 'user', group: 'D · Nhiệm vụ (38–43)', Component: U43MyTasksScreen },

  // USER 44-49
  { index: 44, id: 'u44_lecture_slides', title: 'Slide bài giảng', role: 'user', group: 'E · Tài liệu & tìm kiếm (44–49)', Component: U44LectureSlidesScreen },
  { index: 45, id: 'u45_upload_file', title: 'Tải tệp lên', role: 'user', group: 'E · Tài liệu & tìm kiếm (44–49)', Component: U45UploadFileScreen },
  { index: 46, id: 'u46_saved_docs', title: 'Tài liệu đã lưu', role: 'user', group: 'E · Tài liệu & tìm kiếm (44–49)', Component: U46SavedDocsScreen },
  { index: 47, id: 'u47_search_results', title: 'Kết quả tìm kiếm', role: 'user', group: 'E · Tài liệu & tìm kiếm (44–49)', Component: U47SearchResultsScreen },
  { index: 48, id: 'u48_search_home', title: 'Tìm kiếm', role: 'user', group: 'E · Tài liệu & tìm kiếm (44–49)', Component: U48SearchHomeScreen },
  { index: 49, id: 'u49_share_doc', title: 'Chia sẻ tài liệu', role: 'user', group: 'E · Tài liệu & tìm kiếm (44–49)', Component: U49ShareDocScreen },

  // USER 50-56
  { index: 50, id: 'u50_personal_info', title: 'Thông tin cá nhân', role: 'user', group: 'F · Cá nhân & cài đặt (50–56)', Component: U50PersonalInfoScreen },
  { index: 51, id: 'u51_edit_profile', title: 'Chỉnh sửa hồ sơ', role: 'user', group: 'F · Cá nhân & cài đặt (50–56)', Component: U51EditProfileScreen },
  { index: 52, id: 'u52_registered_courses', title: 'Môn học đã đăng ký', role: 'user', group: 'F · Cá nhân & cài đặt (50–56)', Component: U52RegisteredCoursesScreen },
  { index: 53, id: 'u53_reminder_settings', title: 'Cài đặt nhắc việc', role: 'user', group: 'F · Cá nhân & cài đặt (50–56)', Component: U53ReminderSettingsScreen },
  { index: 54, id: 'u54_change_password', title: 'Đổi mật khẩu', role: 'user', group: 'F · Cá nhân & cài đặt (50–56)', Component: U54ChangePasswordScreen },
  { index: 55, id: 'u55_language_theme', title: 'Ngôn ngữ & giao diện', role: 'user', group: 'F · Cá nhân & cài đặt (50–56)', Component: U55LanguageThemeScreen },
  { index: 56, id: 'u56_logout_modal', title: 'Modal Đăng xuất', role: 'user', group: 'F · Cá nhân & cài đặt (50–56)', Component: U56LogoutModalScreen },

  // USER 57-60
  { index: 57, id: 'u57_help_support', title: 'Trợ giúp & hỗ trợ', role: 'user', group: 'G · Trợ giúp & trạng thái (57–60)', Component: U57HelpSupportScreen },
  { index: 58, id: 'u58_send_feedback', title: 'Gửi phản hồi', role: 'user', group: 'G · Trợ giúp & trạng thái (57–60)', Component: U58SendFeedbackScreen },
  { index: 59, id: 'u59_offline_state', title: 'Trạng thái mất kết nối', role: 'user', group: 'G · Trợ giúp & trạng thái (57–60)', Component: U59OfflineStateScreen },
  { index: 60, id: 'u60_empty_groups', title: 'Nhóm học trống', role: 'user', group: 'G · Trợ giúp & trạng thái (57–60)', Component: U60EmptyGroupsScreen },

  // ADMIN 61-66
  { index: 61, id: 'a61_admin_login', title: 'Đăng nhập quản trị', role: 'admin', group: 'A · Đăng nhập & tổng quan (61–66)', Component: A61AdminLoginScreen },
  { index: 62, id: 'a62_admin_2fa', title: 'Xác thực 2 lớp Admin', role: 'admin', group: 'A · Đăng nhập & tổng quan (61–66)', Component: A62Admin2FAScreen },
  { index: 63, id: 'a63_admin_forgot', title: 'Quên mật khẩu Admin', role: 'admin', group: 'A · Đăng nhập & tổng quan (61–66)', Component: A63AdminForgotScreen },
  { index: 64, id: 'a64_admin_overview', title: 'Tổng quan Admin', role: 'admin', group: 'A · Đăng nhập & tổng quan (61–66)', Component: A64AdminOverviewScreen },
  { index: 65, id: 'a65_admin_analytics', title: 'Báo cáo thống kê', role: 'admin', group: 'A · Đăng nhập & tổng quan (61–66)', Component: A65AdminAnalyticsScreen },
  { index: 66, id: 'a66_admin_export', title: 'Xuất báo cáo', role: 'admin', group: 'A · Đăng nhập & tổng quan (61–66)', Component: A66AdminExportScreen },

  // ADMIN 67-73
  { index: 67, id: 'a67_users_list', title: 'Quản lý người dùng', role: 'admin', group: 'B · Quản lý người dùng (67–73)', Component: A67UsersListScreen },
  { index: 68, id: 'a68_user_detail', title: 'Chi tiết người dùng', role: 'admin', group: 'B · Quản lý người dùng (67–73)', Component: A68UserDetailScreen },
  { index: 69, id: 'a69_add_user', title: 'Thêm người dùng', role: 'admin', group: 'B · Quản lý người dùng (67–73)', Component: A69AddUserScreen },
  { index: 70, id: 'a70_import_users', title: 'Nhập danh sách CSV', role: 'admin', group: 'B · Quản lý người dùng (67–73)', Component: A70ImportUsersScreen },
  { index: 71, id: 'a71_roles_permissions', title: 'Phân quyền & vai trò', role: 'admin', group: 'B · Quản lý người dùng (67–73)', Component: A71RolesPermissionsScreen },
  { index: 72, id: 'a72_lock_user_modal', title: 'Modal Khóa tài khoản', role: 'admin', group: 'B · Quản lý người dùng (67–73)', Component: A72LockUserModalScreen },
  { index: 73, id: 'a73_filter_users', title: 'Lọc người dùng', role: 'admin', group: 'B · Quản lý người dùng (67–73)', Component: A73FilterUsersScreen },

  // ADMIN 74-80
  { index: 74, id: 'a74_courses_list', title: 'Quản lý môn học', role: 'admin', group: 'C · Học vụ: môn, lớp & TKB (74–80)', Component: A74CoursesListScreen },
  { index: 75, id: 'a75_add_course', title: 'Thêm môn học', role: 'admin', group: 'C · Học vụ: môn, lớp & TKB (74–80)', Component: A75AddCourseScreen },
  { index: 76, id: 'a76_course_detail_admin', title: 'Chi tiết môn học Admin', role: 'admin', group: 'C · Học vụ: môn, lớp & TKB (74–80)', Component: A76CourseDetailAdminScreen },
  { index: 77, id: 'a77_assign_lecturer', title: 'Gán giảng viên', role: 'admin', group: 'C · Học vụ: môn, lớp & TKB (74–80)', Component: A77AssignLecturerScreen },
  { index: 78, id: 'a78_class_sections', title: 'Lớp học phần', role: 'admin', group: 'C · Học vụ: môn, lớp & TKB (74–80)', Component: A78ClassSectionsScreen },
  { index: 79, id: 'a79_admin_schedule', title: 'Thời khóa biểu Admin', role: 'admin', group: 'C · Học vụ: môn, lớp & TKB (74–80)', Component: A79AdminScheduleScreen },
  { index: 80, id: 'a80_add_session', title: 'Thêm buổi học', role: 'admin', group: 'C · Học vụ: môn, lớp & TKB (74–80)', Component: A80AddSessionScreen },

  // ADMIN 81-87
  { index: 81, id: 'a81_admin_exams', title: 'Quản lý lịch thi', role: 'admin', group: 'D · Lịch thi, nhóm & tài liệu (81–87)', Component: A81AdminExamsScreen },
  { index: 82, id: 'a82_admin_groups', title: 'Quản lý nhóm', role: 'admin', group: 'D · Lịch thi, nhóm & tài liệu (81–87)', Component: A82AdminGroupsScreen },
  { index: 83, id: 'a83_admin_group_detail', title: 'Chi tiết nhóm SM-892', role: 'admin', group: 'D · Lịch thi, nhóm & tài liệu (81–87)', Component: A83AdminGroupDetailScreen },
  { index: 84, id: 'a84_dissolve_group_modal', title: 'Modal Giải tán nhóm', role: 'admin', group: 'D · Lịch thi, nhóm & tài liệu (81–87)', Component: A84DissolveGroupModalScreen },
  { index: 85, id: 'a85_admin_docs', title: 'Quản lý tài liệu', role: 'admin', group: 'D · Lịch thi, nhóm & tài liệu (81–87)', Component: A85AdminDocsScreen },
  { index: 86, id: 'a86_moderate_docs', title: 'Kiểm duyệt tài liệu', role: 'admin', group: 'D · Lịch thi, nhóm & tài liệu (81–87)', Component: A86ModerateDocsScreen },
  { index: 87, id: 'a87_storage', title: 'Dung lượng lưu trữ', role: 'admin', group: 'D · Lịch thi, nhóm & tài liệu (81–87)', Component: A87StorageScreen },

  // ADMIN 88-93
  { index: 88, id: 'a88_send_broadcast', title: 'Gửi thông báo', role: 'admin', group: 'E · Thông báo & phản hồi (88–93)', Component: A88SendBroadcastScreen },
  { index: 89, id: 'a89_broadcast_history', title: 'Lịch sử thông báo', role: 'admin', group: 'E · Thông báo & phản hồi (88–93)', Component: A89BroadcastHistoryScreen },
  { index: 90, id: 'a90_notification_templates', title: 'Mẫu thông báo', role: 'admin', group: 'E · Thông báo & phản hồi (88–93)', Component: A90NotificationTemplatesScreen },
  { index: 91, id: 'a91_feedback_reports', title: 'Phản hồi & báo cáo', role: 'admin', group: 'E · Thông báo & phản hồi (88–93)', Component: A91FeedbackReportsScreen },
  { index: 92, id: 'a92_feedback_detail', title: 'Chi tiết phản hồi', role: 'admin', group: 'E · Thông báo & phản hồi (88–93)', Component: A92FeedbackDetailScreen },
  { index: 93, id: 'a93_activity_logs', title: 'Nhật ký hoạt động', role: 'admin', group: 'E · Thông báo & phản hồi (88–93)', Component: A93ActivityLogsScreen },

  // ADMIN 94-100
  { index: 94, id: 'a94_system_settings', title: 'Cài đặt hệ thống', role: 'admin', group: 'F · Hệ thống & quản trị (94–100)', Component: A94SystemSettingsScreen },
  { index: 95, id: 'a95_sso_sync', title: 'Đồng bộ SSO', role: 'admin', group: 'F · Hệ thống & quản trị (94–100)', Component: A95SsoSyncScreen },
  { index: 96, id: 'a96_backup_restore', title: 'Sao lưu & khôi phục', role: 'admin', group: 'F · Hệ thống & quản trị (94–100)', Component: A96BackupRestoreScreen },
  { index: 97, id: 'a97_admins_list', title: 'Quản trị viên', role: 'admin', group: 'F · Hệ thống & quản trị (94–100)', Component: A97AdminsListScreen },
  { index: 98, id: 'a98_admin_profile', title: 'Hồ sơ quản trị', role: 'admin', group: 'F · Hệ thống & quản trị (94–100)', Component: A98AdminProfileScreen },
  { index: 99, id: 'a99_admin_change_password', title: 'Đổi mật khẩu Admin', role: 'admin', group: 'F · Hệ thống & quản trị (94–100)', Component: A99AdminChangePasswordScreen },
  { index: 100, id: 'a100_admin_logout_modal', title: 'Modal Đăng xuất quản trị', role: 'admin', group: 'F · Hệ thống & quản trị (94–100)', Component: A100AdminLogoutModalScreen },
];

export const SCREEN_MAP: Record<ScreenId, ScreenEntry> = SCREEN_REGISTRY.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ScreenId, ScreenEntry>,
);
