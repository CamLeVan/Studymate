import * as SecureStore from 'expo-secure-store';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:3000/api/v1';
const ACCESS_TOKEN_KEY = 'studymate.access-token';
const REFRESH_TOKEN_KEY = 'studymate.refresh-token';
export type Session = { accessToken: string; refreshToken: string; tokenType: 'Bearer'; expiresIn: number; account: { id: string; email: string; roles: string[] } };
export type Profile={accountId:string;displayName:string;studentCode?:string;phone?:string;dateOfBirth?:string;faculty?:string;cohort?:string;avatarKey?:string;timezone:string;locale:string};
export type Course={id:string;code:string;title:string;description:string;credits:number;term?:string;status:'active'|'archived'};
export type ScheduleItem={id:string;source:'course'|'personal';title:string;startsAt:string;endsAt:string;courseId?:string;location?:string;allDay:boolean};
export type StudyGroup={id:string;name:string;description:string;inviteCode:string;memberCount:number;role:'owner'|'member';dueAt?:string;requireApproval?:boolean};
export type GroupMember={accountId:string;displayName:string;role:'owner'|'member';joinedAt:string};
export type GroupInvitation={id:string;groupId:string;invitedBy:string;email:string;status:'queued_mock';createdAt:string};
export type DocumentRecord={id:string;title:string;mimeType:string;storageKey:string;visibility:'private'|'group'|'course';moderationStatus?:'pending'|'approved'|'rejected';moderationReason?:string;sizeBytes?:number;storageProvider?:string;createdAt:string};
export type DocumentShare={documentId:string;groupId:string;permission:'view'|'comment'|'edit';sharedBy:string;createdAt:string};
export type MockFile={documentId:string;fileName:string;mimeType:string;downloadUrl:string;mocked:boolean;sizeBytes?:number};
export type AssignmentRecord={id:string;title:string;courseId:string;instructions?:string;dueAt?:string;submissionStatus?:'draft'|'submitted';submissionNote?:string};
export type AssignmentComment={id:string;assignmentId:string;authorId:string;body:string;createdAt:string};
export type GroupPost={id:string;groupId:string;authorId:string;kind:'activity'|'task'|'chat';body:string;taskStatus?:'todo'|'in_progress'|'done';assigneeId?:string;dueAt?:string;attachmentUrl?:string;createdAt:string};
export type QuizRecord={id:string;courseId:string;title:string;opensAt:string|null;closesAt:string|null};
export type GradeRecord={id:string;accountId:string;courseId:string;category:string;score:number;publishedAt?:string};
export type NotificationRecord={id:string;title:string;body:string;readAt?:string;createdAt:string};
export type SystemSetting={key:string;value:unknown;updatedAt:string};
export type AuditRecord={id:string;actorId:string|null;action:string;subjectType:string;subjectId:string;createdAt:string};
export type ManagedUser={id:string;email:string;status:'active'|'locked'|'pending_verification';roles:('student'|'lecturer'|'admin'|'super_admin')[];faculty?:string;cohort?:string};
export type BroadcastRecord={id:string;actorId:string;title:string;body:string;recipientCount:number;createdAt:string};
export type FeedbackRecord={id:string;accountId:string;kind:'suggestion'|'bug'|'other';title:string;body:string;status:'new'|'in_progress'|'closed';response:string|null;createdAt:string;updatedAt:string};
export type PreferenceSettings={scheduleReminders?:{classes:boolean;exams:boolean;deadlines:boolean;advanceMinutes:number};taskReminders?:{urgent:boolean;upcoming:boolean;newTask:boolean;comments:boolean;groupProgress:boolean;quietFrom:string;quietTo:string};appearance?:{language:'Tiếng Việt'|'English';theme:'Sáng'|'Tối'|'Tự động';fontSize:'Nhỏ'|'Vừa'|'Lớn';reducedMotion?:boolean;highContrast?:boolean};sessionNotes?:Record<string,{body:string;remind:boolean}>};
export type ActiveSession={id:string;createdAt:string;expiresAt:string};
export type ClassSection={id:string;courseId:string;code:string;capacity:number;status:'open'|'closed';lecturerId:string|null};
export type SectionOffer=ClassSection&{enrolledCount:number;isEnrolled:boolean};
let accessToken: string | undefined;
export class ApiError extends Error { constructor(readonly status: number, message: string) { super(message); } }

async function persist(session: Session) {
  accessToken = session.accessToken;
  await Promise.all([SecureStore.setItemAsync(ACCESS_TOKEN_KEY, session.accessToken), SecureStore.setItemAsync(REFRESH_TOKEN_KEY, session.refreshToken)]);
}
async function request<T>(path: string, options: RequestInit = {}, retry = true): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}), ...(options.headers || {}) } });
  if (response.status === 401 && retry && !path.startsWith('/auth/')) {
    const refreshToken = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
    if (refreshToken) { const session = await request<Session>('/auth/refresh', { method: 'POST', body: JSON.stringify({ refreshToken }) }, false); await persist(session); return request<T>(path, options, false); }
  }
  if (!response.ok) throw new ApiError(response.status, await response.text() || `HTTP ${response.status}`);
  return response.status === 204 ? undefined as T : response.json() as Promise<T>;
}
export const api = {
  auth: {
    async login(email: string, password: string) { const session = await request<Session>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }); await persist(session); return session; },
    register: (payload: { email: string; password: string; displayName?: string }) => request<{account:{id:string;email:string;roles:string[]};verificationCode?:string}>('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
    verifyEmail:(code:string)=>request<void>('/auth/verify-email',{method:'POST',body:JSON.stringify({code})}),
    resendVerification:(email:string)=>request<{accepted:boolean;verificationCode?:string}>('/auth/resend-verification',{method:'POST',body:JSON.stringify({email})}),
    requestReset:(email:string)=>request<{accepted:boolean;code?:string}>('/auth/password-reset/request',{method:'POST',body:JSON.stringify({email})}),
    confirmReset:(code:string,password:string)=>request<void>('/auth/password-reset/confirm',{method:'POST',body:JSON.stringify({code,password})}),
    changePassword:(currentPassword:string,newPassword:string)=>request<void>('/auth/password',{method:'PUT',body:JSON.stringify({currentPassword,newPassword})}),
    totpStatus:()=>request<{enabled:boolean}>('/auth/totp'),
    totpSetup:()=>request<{secret:string;otpauthUrl:string}>('/auth/totp/setup',{method:'POST'}),
    totpEnable:(code:string)=>request<void>('/auth/totp/enable',{method:'POST',body:JSON.stringify({code})}),
    totpVerify:(code:string)=>request<{valid:boolean}>('/auth/totp/verify',{method:'POST',body:JSON.stringify({code})}),
    totpDisable:()=>request<void>('/auth/totp',{method:'DELETE'}),
    sessions:()=>request<{items:ActiveSession[]}>('/auth/sessions'),
    revokeSession:(id:string)=>request<void>(`/auth/sessions/${encodeURIComponent(id)}`,{method:'DELETE'}),
    async logout() { try { const refreshToken = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY); if (refreshToken) await request('/auth/logout', { method: 'POST', body: JSON.stringify({ refreshToken }) }); } finally { accessToken = undefined; await Promise.all([SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY), SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY)]); } },
  },
  profile: { get: () => request<Profile>('/me/profile'), save: (payload: Pick<Profile,'displayName'> & Partial<Profile>) => request<Profile>('/me/profile', { method: 'PUT', body: JSON.stringify(payload) }) },
  preferences:{get:()=>request<PreferenceSettings>('/me/preferences'),save:(value:PreferenceSettings)=>request<PreferenceSettings>('/me/preferences',{method:'PUT',body:JSON.stringify(value)})},
  courses: { list: (query?: string) => request<{items:Course[]}>(`/me/courses${query ? `?query=${encodeURIComponent(query)}` : ''}`),adminList:()=>request<{items:Course[]}>('/admin/courses'),get:(id:string)=>request<Course>(`/admin/courses/${encodeURIComponent(id)}`),create:(data:Omit<Course,'id'|'status'>)=>request<Course>('/admin/courses',{method:'POST',body:JSON.stringify(data)}),update:(id:string,data:Omit<Course,'id'|'status'>)=>request<Course>(`/admin/courses/${encodeURIComponent(id)}`,{method:'PUT',body:JSON.stringify(data)}),remove:(id:string)=>request<void>(`/admin/courses/${encodeURIComponent(id)}`,{method:'DELETE'}) },
  sections:{list:()=>request<{items:ClassSection[]}>('/admin/sections'),forCourse:(courseId:string)=>request<{items:SectionOffer[]}>(`/me/courses/${encodeURIComponent(courseId)}/sections`),enroll:(id:string)=>request<void>(`/me/sections/${encodeURIComponent(id)}/enroll`,{method:'POST'}),unenroll:(id:string)=>request<void>(`/me/sections/${encodeURIComponent(id)}/enroll`,{method:'DELETE'}),get:(id:string)=>request<ClassSection>(`/admin/sections/${encodeURIComponent(id)}`),create:(data:{courseId:string;code:string;capacity:number})=>request<ClassSection>('/admin/sections',{method:'POST',body:JSON.stringify(data)}),update:(id:string,data:{code:string;capacity:number;status:'open'|'closed'})=>request<ClassSection>(`/admin/sections/${encodeURIComponent(id)}`,{method:'PUT',body:JSON.stringify(data)}),assign:(id:string,lecturerId:string)=>request<ClassSection>(`/admin/sections/${encodeURIComponent(id)}/lecturer`,{method:'PATCH',body:JSON.stringify({lecturerId})}),remove:(id:string)=>request<void>(`/admin/sections/${encodeURIComponent(id)}`,{method:'DELETE'})},
  schedule: { list: (from: string, to: string) => request<{items:ScheduleItem[]}>(`/me/schedule?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`),createEvent:(data:{title:string;startsAt:string;endsAt:string;allDay?:boolean;location?:string})=>request<ScheduleItem>('/me/events',{method:'POST',body:JSON.stringify(data)}),createCourseSession:(data:{title:string;courseId:string;startsAt:string;endsAt:string;location?:string})=>request<ScheduleItem>('/admin/course-sessions',{method:'POST',body:JSON.stringify(data)}),adminList:(from:string,to:string)=>request<{items:ScheduleItem[]}>(`/admin/course-sessions?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`),updateCourseSession:(id:string,data:{title:string;startsAt:string;endsAt:string;location?:string})=>request<ScheduleItem>(`/admin/course-sessions/${encodeURIComponent(id)}`,{method:'PUT',body:JSON.stringify(data)}),removeCourseSession:(id:string)=>request<void>(`/admin/course-sessions/${encodeURIComponent(id)}`,{method:'DELETE'}) },
  groups: {
    list:()=>request<{items:StudyGroup[]}>('/groups'),
    get:(id:string)=>request<StudyGroup>(`/groups/${encodeURIComponent(id)}`),
    members:(id:string)=>request<{items:GroupMember[]}>(`/groups/${encodeURIComponent(id)}/members`),
    invitations:(id:string)=>request<{items:GroupInvitation[]}>(`/groups/${encodeURIComponent(id)}/invitations`),
    invite:(id:string,email:string)=>request<GroupInvitation>(`/groups/${encodeURIComponent(id)}/invitations`,{method:'POST',body:JSON.stringify({email})}),
    adminList:()=>request<{items:StudyGroup[]}>('/admin/groups'),
    adminMembers:(id:string)=>request<{items:GroupMember[]}>(`/admin/groups/${encodeURIComponent(id)}/members`),
    adminRemove:(id:string)=>request<void>(`/admin/groups/${encodeURIComponent(id)}`,{method:'DELETE'}),
    create:(data:{name:string;description?:string;dueAt?:string;requireApproval?:boolean})=>request<StudyGroup>('/groups',{method:'POST',body:JSON.stringify(data)}),
    update:(id:string,data:{name:string;description?:string;dueAt?:string;requireApproval?:boolean})=>request<StudyGroup>(`/groups/${encodeURIComponent(id)}`,{method:'PUT',body:JSON.stringify(data)}),
    remove:(id:string)=>request<void>(`/groups/${encodeURIComponent(id)}`,{method:'DELETE'}),
    leave:(id:string)=>request<void>(`/groups/${encodeURIComponent(id)}/membership`,{method:'DELETE'}),
    transferOwner:(id:string,newOwnerAccountId:string)=>request<void>(`/groups/${encodeURIComponent(id)}/owner`,{method:'PATCH',body:JSON.stringify({newOwnerAccountId})}),
    joinByCode:(code:string)=>request<void>('/groups/join',{method:'POST',body:JSON.stringify({code})}),
    posts:(id:string)=>request<{items:GroupPost[]}>(`/groups/${encodeURIComponent(id)}/posts`),
    createPost:(id:string,kind:GroupPost['kind'],body:string,extra?:{assigneeId?:string;dueAt?:string;attachmentUrl?:string})=>request<GroupPost>(`/groups/${encodeURIComponent(id)}/posts`,{method:'POST',body:JSON.stringify({kind,body,...extra})}),
    updateTaskStatus:(id:string,postId:string,status:'todo'|'in_progress'|'done')=>request<GroupPost>(`/groups/${encodeURIComponent(id)}/posts/${encodeURIComponent(postId)}/status`,{method:'PATCH',body:JSON.stringify({status})}),
  },
  documents:{
    bookmarks:()=>request<{items:DocumentRecord[]}>('/me/document-bookmarks'),
    bookmark:(id:string)=>request<void>(`/documents/${encodeURIComponent(id)}/bookmark`,{method:'POST'}),
    unbookmark:(id:string)=>request<void>(`/documents/${encodeURIComponent(id)}/bookmark`,{method:'DELETE'}),
    shares:(id:string)=>request<{items:DocumentShare[]}>(`/documents/${encodeURIComponent(id)}/shares`),
    share:(id:string,groupId:string,permission:DocumentShare['permission'])=>request<DocumentShare>(`/documents/${encodeURIComponent(id)}/shares`,{method:'POST',body:JSON.stringify({groupId,permission})}),
    upload:(data:{title:string;mimeType:string;contentBase64:string;visibility?:'private'|'group'|'course'})=>request<{document:DocumentRecord;mocked:boolean;storageProvider:string;sizeBytes:number}>('/documents/upload',{method:'POST',body:JSON.stringify(data)}),
    mockUpload:(title:string,mimeType:string)=>request<{document:DocumentRecord;mocked:boolean;downloadUrl:string}>('/documents/mock-upload',{method:'POST',body:JSON.stringify({title,mimeType})}),
    mockDownload:(id:string)=>request<MockFile>(`/documents/${encodeURIComponent(id)}/mock-download`),
    adminList:()=>request<{items:DocumentRecord[]}>('/admin/documents'),
    moderate:(id:string,status:'approved'|'rejected',reason?:string)=>request<DocumentRecord>(`/admin/documents/${encodeURIComponent(id)}/moderation`,{method:'PATCH',body:JSON.stringify({status,reason})}),
    list:(q?:string)=>request<{items:DocumentRecord[]}>(`/documents${q?`?q=${encodeURIComponent(q)}`:''}`),
    get:(id:string)=>request<DocumentRecord>(`/documents/${encodeURIComponent(id)}`),
    create:(data:Pick<DocumentRecord,'title'|'mimeType'|'storageKey'|'visibility'>)=>request<DocumentRecord>('/documents',{method:'POST',body:JSON.stringify(data)}),
    update:(id:string,data:Pick<DocumentRecord,'title'|'visibility'>)=>request<DocumentRecord>(`/documents/${encodeURIComponent(id)}`,{method:'PUT',body:JSON.stringify(data)}),
    remove:(id:string)=>request<void>(`/documents/${encodeURIComponent(id)}`,{method:'DELETE'}),
  },
  assignments:{
    list:()=>request<{items:AssignmentRecord[]}>('/assignments'),
    get:(id:string)=>request<AssignmentRecord>(`/assignments/${encodeURIComponent(id)}`),
    create:(data:{courseId:string;title:string;instructions?:string;dueAt?:string})=>request<AssignmentRecord>('/assignments',{method:'POST',body:JSON.stringify(data)}),
    update:(id:string,data:{title:string;instructions?:string;dueAt?:string})=>request<AssignmentRecord>(`/assignments/${encodeURIComponent(id)}`,{method:'PUT',body:JSON.stringify(data)}),
    remove:(id:string)=>request<void>(`/assignments/${encodeURIComponent(id)}`,{method:'DELETE'}),
    start:(id:string,note?:string)=>request<void>(`/assignments/${encodeURIComponent(id)}/start`,{method:'POST',...(note!==undefined?{body:JSON.stringify({note})}:{})}),
    submit:(id:string,note?:string)=>request<void>(`/assignments/${encodeURIComponent(id)}/submit`,{method:'POST',...(note!==undefined?{body:JSON.stringify({note})}:{})}),
    comments:(id:string)=>request<{items:AssignmentComment[]}>(`/assignments/${encodeURIComponent(id)}/comments`),
    comment:(id:string,body:string)=>request<AssignmentComment>(`/assignments/${encodeURIComponent(id)}/comments`,{method:'POST',body:JSON.stringify({body})}),
  },
  quizzes:{
    list:()=>request<{items:QuizRecord[]}>('/quizzes'),
    adminList:()=>request<{items:QuizRecord[]}>('/admin/quizzes'),
    get:(id:string)=>request<QuizRecord>(`/quizzes/${encodeURIComponent(id)}`),
    create:(data:{courseId:string;title:string;opensAt:string|null;closesAt:string|null})=>request<QuizRecord>('/quizzes',{method:'POST',body:JSON.stringify(data)}),
    update:(id:string,title:string)=>request<QuizRecord>(`/quizzes/${encodeURIComponent(id)}`,{method:'PUT',body:JSON.stringify({title})}),
    remove:(id:string)=>request<void>(`/quizzes/${encodeURIComponent(id)}`,{method:'DELETE'}),
    attempt:(id:string,answers:Record<string,string>)=>request<void>(`/quizzes/${encodeURIComponent(id)}/attempt`,{method:'POST',body:JSON.stringify({answers})}),
  },
  grades:{
    list:()=>request<{items:GradeRecord[]}>('/grades'),
    get:(id:string)=>request<GradeRecord>(`/grades/${encodeURIComponent(id)}`),
    create:(data:{accountId:string;courseId:string;category:string;score:number;publishedAt?:string})=>request<GradeRecord>('/grades',{method:'POST',body:JSON.stringify(data)}),
    update:(id:string,score:number,publishedAt?:string)=>request<GradeRecord>(`/grades/${encodeURIComponent(id)}`,{method:'PUT',body:JSON.stringify({score,publishedAt})}),
    remove:(id:string)=>request<void>(`/grades/${encodeURIComponent(id)}`,{method:'DELETE'}),
  },
  notifications:{
    list:()=>request<{items:NotificationRecord[]}>('/notifications'),
    create:(accountId:string,title:string,body:string)=>request<NotificationRecord>('/notifications',{method:'POST',body:JSON.stringify({accountId,title,body})}),
    markRead:(id:string)=>request<void>(`/notifications/${encodeURIComponent(id)}/read`,{method:'PATCH'}),
    remove:(id:string)=>request<void>(`/notifications/${encodeURIComponent(id)}`,{method:'DELETE'}),
  },
  broadcasts:{
    list:()=>request<{items:BroadcastRecord[]}>('/admin/notification-broadcasts'),
    send:(title:string,body:string)=>request<BroadcastRecord>('/admin/notification-broadcasts',{method:'POST',body:JSON.stringify({title,body})}),
  },
  feedback:{
    mine:()=>request<{items:FeedbackRecord[]}>('/me/feedback'),
    create:(kind:FeedbackRecord['kind'],title:string,body:string)=>request<FeedbackRecord>('/feedback',{method:'POST',body:JSON.stringify({kind,title,body})}),
    adminList:()=>request<{items:FeedbackRecord[]}>('/admin/feedback'),
    adminGet:(id:string)=>request<FeedbackRecord>(`/admin/feedback/${encodeURIComponent(id)}`),
    adminUpdate:(id:string,status:FeedbackRecord['status'],response:string|null)=>request<FeedbackRecord>(`/admin/feedback/${encodeURIComponent(id)}`,{method:'PATCH',body:JSON.stringify({status,response})}),
  },
  admin:{
    users:()=>request<{items:ManagedUser[]}>('/admin/users'),
    user:(id:string)=>request<ManagedUser>(`/admin/users/${encodeURIComponent(id)}`),
    createUser:(data:{email:string;password:string;status:ManagedUser['status'];roles:ManagedUser['roles']})=>request<ManagedUser>('/admin/users',{method:'POST',body:JSON.stringify(data)}),
    updateUser:(id:string,data:{status:ManagedUser['status'];roles:ManagedUser['roles']})=>request<ManagedUser>(`/admin/users/${encodeURIComponent(id)}`,{method:'PUT',body:JSON.stringify(data)}),
    removeUser:(id:string)=>request<void>(`/admin/users/${encodeURIComponent(id)}`,{method:'DELETE'}),
    settings:()=>request<{items:SystemSetting[]}>('/admin/settings'),
    setting:(key:string)=>request<SystemSetting>(`/admin/settings/${encodeURIComponent(key)}`),
    saveSetting:(key:string,value:unknown)=>request<SystemSetting>(`/admin/settings/${encodeURIComponent(key)}`,{method:'PUT',body:JSON.stringify({value})}),
    audit:()=>request<{items:AuditRecord[]}>('/admin/audit'),
  },
  // TODO: [ADVANCED - MOCKED] S3, push, SSO and remote-calendar adapters remain contract mocks.
};
