export type UserRole = 'student' | 'lecturer' | 'admin' | 'super_admin';

export interface UserProfile {
  id: string;
  initials: string;
  name: string;
  mssv?: string;
  faculty: string;
  className?: string;
  cohort?: string;
  email: string;
  phone?: string;
  dob?: string;
  school: string;
  role: UserRole;
  status: 'active' | 'locked';
}

export interface Course {
  id: string;
  code: string;
  name: string;
  credits: number;
  lecturer: string;
  room: string;
  scheduleText: string;
  semester: string;
}

export interface StudyGroup {
  id: string;
  code: string; // e.g. SM-892
  name: string;
  courseName: string;
  leaderName: string;
  memberCount: number;
  progressPercent: number;
  dueDate: string;
}

export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface TaskItem {
  id: string;
  groupCode?: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  assignees: string[];
  subtasks: { id: string; title: string; done: boolean }[];
}

export interface DocumentItem {
  id: string;
  title: string;
  courseName: string;
  fileType: 'PDF' | 'PPT' | 'FIG' | 'DOCX';
  sizeLabel: string;
  updatedAt: string;
  visibility: 'public' | 'group' | 'internal';
}

export interface ExamItem {
  id: string;
  courseName: string;
  examType: 'Giữa kỳ' | 'Cuối kỳ' | 'Báo cáo';
  date: string;
  timeRange: string;
  room: string;
  seatNumber?: string;
  status: 'published' | 'draft';
}

export interface AdminOverviewStats {
  totalUsers: number;
  totalGroups: number;
  totalDocuments: number;
  activeToday: number;
  pendingDocs: number;
  openFeedbacks: number;
}
