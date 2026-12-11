export type ScreenId =
  // USER 1-18: Core
  | 'u01_splash'
  | 'u02_login'
  | 'u03_home'
  | 'u04_schedule_week'
  | 'u05_group_board'
  | 'u06_add_task'
  | 'u07_task_detail'
  | 'u08_documents'
  | 'u09_onboarding'
  | 'u10_groups_list'
  | 'u11_join_group'
  | 'u12_deadlines'
  | 'u13_course_detail'
  | 'u14_file_preview'
  | 'u15_group_members'
  | 'u16_group_board_synced'
  | 'u17_notifications'
  | 'u18_profile'
  // USER 19-24: A · Đăng ký & xác thực
  | 'u19_register'
  | 'u20_forgot_password'
  | 'u21_verify_email'
  | 'u22_reset_password'
  | 'u23_account_security'
  | 'u24_complete_profile'
  // USER 25-30: B · Lịch học & lịch thi
  | 'u25_schedule_month'
  | 'u26_class_detail'
  | 'u27_add_personal_event'
  | 'u28_exams'
  | 'u29_exam_detail'
  | 'u30_schedule_reminders'
  // USER 31-37: C · Nhóm & cộng tác
  | 'u31_create_group'
  | 'u32_invite_members'
  | 'u33_group_settings'
  | 'u34_group_activity'
  | 'u35_group_chat'
  | 'u36_progress_report'
  | 'u37_leave_group_modal'
  // USER 38-43: D · Nhiệm vụ
  | 'u38_edit_task'
  | 'u39_task_comments'
  | 'u40_submit_draft'
  | 'u41_delete_task_modal'
  | 'u42_task_filter'
  | 'u43_my_tasks'
  // USER 44-49: E · Tài liệu & tìm kiếm
  | 'u44_lecture_slides'
  | 'u45_upload_file'
  | 'u46_saved_docs'
  | 'u47_search_results'
  | 'u48_search_home'
  | 'u49_share_doc'
  // USER 50-56: F · Cá nhân & cài đặt
  | 'u50_personal_info'
  | 'u51_edit_profile'
  | 'u52_registered_courses'
  | 'u53_reminder_settings'
  | 'u54_change_password'
  | 'u55_language_theme'
  | 'u56_logout_modal'
  // USER 57-60: G · Trợ giúp & trạng thái hệ thống
  | 'u57_help_support'
  | 'u58_send_feedback'
  | 'u59_offline_state'
  | 'u60_empty_groups'
  // ADMIN 61-66: A · Đăng nhập & tổng quan
  | 'a61_admin_login'
  | 'a62_admin_2fa'
  | 'a63_admin_forgot'
  | 'a64_admin_overview'
  | 'a65_admin_analytics'
  | 'a66_admin_export'
  // ADMIN 67-73: B · Quản lý người dùng
  | 'a67_users_list'
  | 'a68_user_detail'
  | 'a69_add_user'
  | 'a70_import_users'
  | 'a71_roles_permissions'
  | 'a72_lock_user_modal'
  | 'a73_filter_users'
  // ADMIN 74-80: C · Học vụ: môn học, lớp & TKB
  | 'a74_courses_list'
  | 'a75_add_course'
  | 'a76_course_detail_admin'
  | 'a77_assign_lecturer'
  | 'a78_class_sections'
  | 'a79_admin_schedule'
  | 'a80_add_session'
  // ADMIN 81-87: D · Lịch thi, nhóm & tài liệu
  | 'a81_admin_exams'
  | 'a82_admin_groups'
  | 'a83_admin_group_detail'
  | 'a84_dissolve_group_modal'
  | 'a85_admin_docs'
  | 'a86_moderate_docs'
  | 'a87_storage'
  // ADMIN 88-93: E · Thông báo & phản hồi
  | 'a88_send_broadcast'
  | 'a89_broadcast_history'
  | 'a90_notification_templates'
  | 'a91_feedback_reports'
  | 'a92_feedback_detail'
  | 'a93_activity_logs'
  // ADMIN 94-100: F · Hệ thống & tài khoản quản trị
  | 'a94_system_settings'
  | 'a95_sso_sync'
  | 'a96_backup_restore'
  | 'a97_admins_list'
  | 'a98_admin_profile'
  | 'a99_admin_change_password'
  | 'a100_admin_logout_modal';

export interface ScreenMeta {
  index: number;
  id: ScreenId;
  title: string;
  role: 'user' | 'admin';
  group: string;
}
