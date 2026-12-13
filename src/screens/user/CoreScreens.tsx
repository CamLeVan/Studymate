import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
 Ionicons , LinearGradient , SafeAreaView } from '../../theme/themed-native';
import {
  AvatarCircle,
  Card,
  CheckboxRow,
  IllustrationCard,
  InputField,
  KeyValueTable,
  ListRow,
  PillBadge,
  PrimaryButton,
  ProgressBar,
  ScreenShell,
  SecondaryButton,
  SectionHeader,
  SegmentedTabs,
  StatTile,
} from '../../components/ui';
import { useNav } from '../../navigation/NavigationContext';
import { COLORS, RADII, SHADOWS, SPACING } from '../../theme/tokens';
import { api, type AssignmentRecord, type Course, type DocumentRecord, type GroupMember, type GroupPost, type NotificationRecord, type Profile, type ScheduleItem, type SectionOffer, type StudyGroup } from '../../services/api';

// 1. Splash
export const U01SplashScreen: React.FC = () => {
  const { navigate } = useNav();
  return (
    <LinearGradient colors={['#155EEF', '#0B46C6']} style={{ flex: 1 }}>
      <SafeAreaView style={styles.splashWrap}>
        <View style={styles.splashCenter}>
          <View style={styles.splashLogo}>
            <Ionicons name="school-outline" size={38} color="#FFFFFF" />
          </View>
          <Text style={styles.splashTitle}>StudyMate</Text>
          <Text style={styles.splashSub}>Học tập thông minh cùng sinh viên</Text>
        </View>
        <View style={{ width: '100%', gap: 10 }}>
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() => navigate('u09_onboarding')}
            style={styles.splashCta}
          >
            <Text style={styles.splashCtaText}>BẮT ĐẦU NGAY</Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => navigate('a61_admin_login')}
            style={styles.splashAdminLink}
          >
            <Text style={styles.splashAdminText}>Cổng quản trị (Admin Demo) →</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

// 2. Đăng nhập (fixed spacing between Remember & Forgot)
export const U02LoginScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submit = async () => {
    try {
      setSubmitting(true);
      const session = await api.auth.login(email.trim(), password);
      const isAdminAccount = session.account.roles.some((r) => r === 'admin' || r === 'super_admin');
      showToast(isAdminAccount ? 'Đăng nhập quản trị thành công' : 'Đăng nhập thành công');
      navigate(isAdminAccount ? 'a64_admin_overview' : 'u03_home');
    }
    catch { showToast('Không thể đăng nhập. Kiểm tra email hoặc mật khẩu.'); }
    finally { setSubmitting(false); }
  };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        <LinearGradient colors={['#155EEF', '#0B46C6']} style={styles.loginHero}>
          <View style={styles.loginHeroIcon}>
            <Ionicons name="school-outline" size={26} color="#FFFFFF" />
          </View>
          <Text style={styles.loginHeroTitle}>StudyMate</Text>
          <Text style={styles.loginHeroSub}>Cổng sinh viên VKU</Text>
        </LinearGradient>

        <View style={{ paddingHorizontal: SPACING.lg, marginTop: -22 }}>
          <Card style={{ padding: SPACING.lg + 2 }}>
            <Text style={styles.cardHeading}>Đăng nhập</Text>
            <Text style={styles.cardSub}>Dùng email sinh viên để đăng nhập</Text>

            <View style={{ marginTop: SPACING.md }}>
              <InputField
                label="Email"
                value={email}
                onChangeText={setEmail}
                icon="mail-outline"
                keyboardType="email-address"
              />
              <InputField
                label="Mật khẩu"
                value={password}
                onChangeText={setPassword}
                icon="lock-closed-outline"
                secure
              />
            </View>

            <View style={styles.loginMetaRow}>
              <View style={{ flex: 1 }}>
                <CheckboxRow label="Ghi nhớ phiên" defaultChecked />
              </View>
              <TouchableOpacity onPress={() => navigate('u20_forgot_password')} hitSlop={8}>
                <Text style={styles.linkText}>Quên mật khẩu?</Text>
              </TouchableOpacity>
            </View>

            <View style={{ marginTop: SPACING.md, gap: 10 }}>
              <PrimaryButton
                title={submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
                icon="arrow-forward"
                onPress={submit}
              />

              <View style={styles.orRow}>
                <View style={styles.orLine} />
                <Text style={styles.orText}>hoặc</Text>
                <View style={styles.orLine} />
              </View>

              <SecondaryButton
                title="Đăng nhập bằng tài khoản VKU (SSO)"
                icon="shield-checkmark-outline"
                onPress={() => {
                  showToast('Đăng nhập SSO VKU chưa được cấu hình.');
                }}
              />
            </View>

            <View style={styles.faceIdRow}>
              <Ionicons name="scan-outline" size={14} color={COLORS.textMuted} />
              <Text style={styles.faceIdText}>Hỗ trợ FaceID & bảo mật 2 lớp</Text>
            </View>

            <View style={styles.registerPrompt}>
              <Text style={styles.registerPromptText}>Chưa có tài khoản? </Text>
              <TouchableOpacity onPress={() => navigate('u19_register')}>
                <Text style={styles.linkText}>Đăng ký</Text>
              </TouchableOpacity>
            </View>
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// 3. Trang chủ
export const U03HomeScreen: React.FC = () => {
  const { navigate,setSelectedScheduleItem,setSelectedAssignmentId,setSelectedGroupId } = useNav();
  const [profile,setProfile]=useState<Profile|null>(null);const [schedule,setSchedule]=useState<ScheduleItem[]>([]);const [assignments,setAssignments]=useState<AssignmentRecord[]>([]);const [groups,setGroups]=useState<StudyGroup[]>([]);const [notifications,setNotifications]=useState<NotificationRecord[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');const [now]=useState(()=>Date.now());
  useEffect(()=>{let active=true;Promise.all([api.profile.get().catch(()=>null),api.schedule.list(new Date(now).toISOString(),new Date(now+7*86400000).toISOString()),api.assignments.list(),api.groups.list(),api.notifications.list()]).then(([p,s,a,g,n])=>{if(active){setProfile(p);setSchedule(s.items);setAssignments(a.items);setGroups(g.items);setNotifications(n.items)}}).catch(()=>{if(active)setError('Không tải được dữ liệu trang chủ.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[now]);
  const nextClass=schedule.find(item=>item.source==='course'&&new Date(item.endsAt).getTime()>now);
  const urgent=assignments.filter(item=>item.dueAt&&new Date(item.dueAt).getTime()>=now).sort((a,b)=>new Date(a.dueAt||0).getTime()-new Date(b.dueAt||0).getTime()).slice(0,2);
  const unread=notifications.filter(item=>!item.readAt).length;
  return (
    <ScreenShell showBack={false} userTab="home">
      {loading&&<Text>Đang tải trang chủ...</Text>}{!!error&&<Text>{error}</Text>}
      <View style={styles.homeHeader}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => navigate('u18_profile')}
          style={styles.homeUserLeft}
        >
          <AvatarCircle initials={profile?.displayName?.slice(0,2).toUpperCase()||'?'} size={42} />
          <View>
            <Text style={styles.homeGreetingSub}>Xin chào,</Text>
            <Text style={styles.homeGreetingName}>{profile?.displayName||'Người dùng'}!</Text>
          </View>
        </TouchableOpacity>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity
            onPress={() => navigate('u48_search_home')}
            style={styles.iconBtn}
          >
            <Ionicons name="search-outline" size={20} color={COLORS.text} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigate('u17_notifications')}
            style={styles.iconBtn}
          >
            <Ionicons name="notifications-outline" size={20} color={COLORS.text} />
            {unread>0&&<View style={styles.notifDot} />}
          </TouchableOpacity>
        </View>
      </View>

      <LinearGradient
        colors={['#155EEF', '#0E48C5']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroClassCard}
      >
        <View style={styles.heroClassTop}>
          <View style={styles.livePill}>
            <View style={styles.liveDot} />
            <Text style={styles.livePillText}>{nextClass?'Sắp tới':'Chưa có lịch'}</Text>
          </View>
          <Text style={styles.heroClassNext}>Buổi học kế tiếp</Text>
        </View>
        <Text style={styles.heroClassTime}>{nextClass?`${new Date(nextClass.startsAt).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})} – ${new Date(nextClass.endsAt).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})}`:'—'}</Text>
        <Text style={styles.heroClassName}>{nextClass?`${nextClass.title} · ${nextClass.location||'Chưa có phòng'}`:'Chưa có buổi học trong 7 ngày tới'}</Text>
        <View style={styles.heroClassBottom}>
          <Text style={styles.heroClassRemain}>{nextClass?new Date(nextClass.startsAt).toLocaleDateString('vi-VN'):'—'}</Text>
          <TouchableOpacity
            onPress={() => {if(nextClass){setSelectedScheduleItem(nextClass);navigate('u26_class_detail')}}}
            style={styles.heroClassBtn}
          >
            <Text style={styles.heroClassBtnText}>Xem chi tiết</Text>
            <Ionicons name="chevron-forward" size={14} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <View style={styles.quickGrid}>
        {[
          { label: groups[0]?.name||'Nhóm của tôi', icon: 'folder-outline' as const, color: COLORS.primary, target: 'u05_group_board' as const },
          { label: 'Nhóm mới', icon: 'add-circle-outline' as const, color: COLORS.teal, target: 'u31_create_group' as const },
          { label: 'Thông báo', icon: 'notifications-outline' as const, color: COLORS.warning, badge: unread?String(unread):undefined, target: 'u17_notifications' as const },
          { label: 'Tài liệu', icon: 'document-text-outline' as const, color: COLORS.purple, target: 'u08_documents' as const },
        ].map((q) => (
          <TouchableOpacity
            key={q.label}
            activeOpacity={0.78}
            onPress={() => {if(q.target==='u05_group_board'&&groups[0])setSelectedGroupId(groups[0].id);navigate(q.target)}}
            style={styles.quickItem}
          >
            <View style={[styles.quickIconBox, { backgroundColor: `${q.color}14` }]}>
              <Ionicons name={q.icon} size={22} color={q.color} />
              {q.badge ? (
                <View style={styles.quickBadge}>
                  <Text style={styles.quickBadgeText}>{q.badge}</Text>
                </View>
              ) : null}
            </View>
            <Text style={styles.quickLabel} numberOfLines={1}>
              {q.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <SectionHeader
        title="Deadline khẩn"
        actionLabel="Xem tất cả"
        onAction={() => navigate('u12_deadlines')}
      />

      {!loading&&urgent.length===0&&<Text>Không có deadline sắp tới.</Text>}
      {urgent.map(item=><Card key={item.id} tone="amber" onPress={()=>{setSelectedAssignmentId(item.id);navigate('u07_task_detail')}}><View style={styles.rowBetween}><View style={styles.rowIconLeft}><View style={[styles.badgeSquare,{backgroundColor:COLORS.warningSoft}]}><Ionicons name="flag-outline" size={18} color={COLORS.warning}/></View><View style={{flex:1}}><Text style={styles.rowTitle}>{item.title}</Text><Text style={styles.rowSubtitle}>{item.dueAt?new Date(item.dueAt).toLocaleString('vi-VN'):'—'}</Text></View></View><PillBadge label="Sắp hạn" tone="amber"/></View></Card>)}
      {groups[0]&&<Card onPress={()=>{setSelectedGroupId(groups[0].id);navigate('u05_group_board')}}><View style={[styles.rowBetween,{marginBottom:8}]}><View><Text style={styles.rowTitle}>{groups[0].name}</Text><Text style={styles.rowSubtitle}>{groups[0].memberCount} thành viên · {groups[0].inviteCode}</Text></View></View></Card>}
    </ScreenShell>
  );
};

// 4. Thời khóa biểu (Tuần)
export const U04ScheduleWeekScreen: React.FC = () => {
  const { navigate,setSelectedScheduleItem } = useNav();
  const [selectedDay, setSelectedDay] = useState(new Date().getDay());
  const [items, setItems] = useState<ScheduleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [now] = useState(() => new Date());
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  const mondayTime = monday.getTime();
  const days = Array.from({length: 6}, (_, index) => { const date = new Date(monday); date.setDate(monday.getDate() + index); return {d:`T${index + 2}`,n:date.getDate(),weekday:date.getDay()}; });
  useEffect(() => {
    let active = true;
    const from = new Date(mondayTime); const to = new Date(mondayTime); to.setDate(to.getDate() + 7);
    api.schedule.list(from.toISOString(), to.toISOString()).then(result => { if(active) setItems(result.items); }).catch(() => { if(active) setError('Không tải được lịch học.'); }).finally(() => { if(active) setLoading(false); });
    return () => { active = false; };
  }, [mondayTime]);

  return (
    <View style={{ flex: 1 }}>
      <ScreenShell
        title="Thời khóa biểu"
        subtitle={`Tuần ${monday.getDate()} – ${days[5].n} tháng ${monday.getMonth()+1}`}
        showBack={false}
        userTab="schedule"
        rightElement={
          <TouchableOpacity
            onPress={() => navigate('u30_schedule_reminders')}
            style={styles.iconBtn}
          >
            <Ionicons name="notifications-outline" size={19} color={COLORS.primary} />
          </TouchableOpacity>
        }
      >
        <SegmentedTabs
          items={['Tuần', 'Tháng']}
          active="Tuần"
          onChange={(v) => {
            if (v === 'Tháng') navigate('u25_schedule_month');
          }}
        />

        <View style={styles.weekStrip}>
          {days.map((item) => {
            const active = item.weekday === selectedDay;
            return (
              <TouchableOpacity
                key={item.n}
                onPress={() => setSelectedDay(item.weekday)}
                style={[styles.dayChip, active && styles.dayChipActive]}
              >
                <Text style={[styles.dayChipLabel, active && { color: '#FFFFFF' }]}>{item.d}</Text>
                <Text style={[styles.dayChipNum, active && { color: '#FFFFFF' }]}>{item.n}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <SectionHeader title="Lịch trong tuần" rightText={`${items.length} buổi`} />
        {loading && <Text>Đang tải lịch học...</Text>}
        {!!error && <Text>{error}</Text>}

        {items.map((cls) => (
          <View key={cls.id} style={styles.scheduleRow}>
            <Text style={styles.scheduleTime}>{new Date(cls.startsAt).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})}{'\n'}{new Date(cls.endsAt).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})}</Text>
            <Card style={{ flex: 1, marginBottom: 0 }} onPress={() => {setSelectedScheduleItem(cls);navigate('u26_class_detail')}}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={styles.rowTitle}>{cls.title}</Text>
                  <Text style={styles.rowSubtitle}>
                    <Ionicons name="location-outline" size={12} color={COLORS.textMuted} /> {cls.location || 'Lịch cá nhân'}
                  </Text>
                </View>
                <PillBadge label={cls.source === 'personal' ? 'Cá nhân' : 'Lớp học'} tone="blue" />
              </View>
            </Card>
          </View>
        ))}

        <SectionHeader
          title="Lịch thi & hạn nộp"
          actionLabel="Xem lịch thi"
          onAction={() => navigate('u28_exams')}
        />
        <Card tone="amber" onPress={() => navigate('u29_exam_detail')}>
          <View style={styles.rowBetween}>
            <View style={styles.rowIconLeft}>
              <View style={[styles.badgeSquare, { backgroundColor: COLORS.warningSoft }]}>
                <Ionicons name="document-text-outline" size={18} color={COLORS.warning} />
              </View>
              <View>
                <Text style={styles.rowTitle}>Báo cáo giữa kỳ Kiến trúc MT</Text>
                <Text style={styles.rowSubtitle}>Dài hạn · Nộp trực tuyến</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
          </View>
        </Card>
      </ScreenShell>

      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => navigate('u27_add_personal_event')}
        style={styles.fab}
      >
        <Ionicons name="add" size={26} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
};

// Shared Kanban Board builder for screens 5 & 16 (fixes cramped word-wrapping)
const KanbanBoardView: React.FC<{ synced?: boolean }> = ({ synced = false }) => {
  const { navigate,selectedGroupId,showToast } = useNav();
  const [group,setGroup]=useState<StudyGroup|null>(null);const [posts,setPosts]=useState<GroupPost[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{if(!selectedGroupId)return;let active=true;Promise.all([api.groups.get(selectedGroupId),api.groups.posts(selectedGroupId)]).then(([g,p])=>{if(active){setGroup(g);setPosts(p.items)}}).catch(()=>{if(active)setError('Không tải được bảng việc nhóm.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[selectedGroupId]);
  const tasks=posts.filter(post=>post.kind==='task');
  const byStatus=(status:'todo'|'in_progress'|'done')=>tasks.filter(task=>(task.taskStatus||'todo')===status);
  const moveTask=async(task:GroupPost)=>{if(!selectedGroupId)return;const status=task.taskStatus==='todo'?'in_progress':task.taskStatus==='in_progress'?'done':'todo';try{const updated=await api.groups.updateTaskStatus(selectedGroupId,task.id,status);setPosts(current=>current.map(post=>post.id===task.id?updated:post));showToast('Đã cập nhật trạng thái việc nhóm')}catch{showToast('Không cập nhật được trạng thái việc nhóm.')}};
  const taskCard=(task:GroupPost)=><TouchableOpacity key={task.id} onPress={()=>void moveTask(task)}><Card><PillBadge label="Việc nhóm" tone="blue" /><Text style={styles.kanbanCardTitle}>{task.body}</Text><Text style={styles.kanbanDate}>{new Date(task.createdAt).toLocaleDateString('vi-VN')} · Chạm để chuyển trạng thái</Text></Card></TouchableOpacity>;

  return (
    <ScreenShell
      title={group?.name||'Bảng việc nhóm'}
      subtitle={`${group?.inviteCode||'—'} · ${group?.memberCount||0} thành viên`}
      userTab="groups"
      rightElement={<PillBadge label={group?.inviteCode||'—'} tone="blue" />}
    >
      <SegmentedTabs
        items={['Bảng việc', 'Thành viên', 'Tài liệu']}
        active="Bảng việc"
        onChange={(tab) => {
          if (tab === 'Thành viên') navigate('u15_group_members');
          if (tab === 'Tài liệu') navigate('u08_documents');
        }}
      />

      {!selectedGroupId&&<Text>Chưa chọn nhóm.</Text>}{loading&&!!selectedGroupId&&<Text>Đang tải bảng việc...</Text>}{!!error&&<Text>{error}</Text>}
      {synced && !loading && !error && group ? (
        <Card tone="green" style={{ paddingVertical: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
            <Text style={{ fontSize: 13, fontWeight: '600', color: COLORS.successText }}>
              Dữ liệu nhóm đã đồng bộ
            </Text>
          </View>
        </Card>
      ) : (
        <Card>
          <View style={[styles.rowBetween, { marginBottom: 8 }]}>
            <Text style={styles.rowTitle}>Tiến độ chung cả nhóm</Text>
            <Text style={{ fontSize: 13.5, fontWeight: '700', color: COLORS.primary }}>
              {byStatus('done').length}/{tasks.length} việc
            </Text>
          </View>
          <ProgressBar percent={tasks.length?Math.round(byStatus('done').length/tasks.length*100):0} />
          <View style={styles.kanbanSummaryPills}>
            <PillBadge label={`${byStatus('todo').length} Cần làm`} tone="amber" icon="flag-outline" />
          </View>
        </Card>
      )}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.kanbanRow}
      >
        {/* Column 1 */}
        <View style={styles.kanbanCol}>
          <View style={styles.kanbanColHead}>
            <Text style={styles.kanbanColTitle}>Cần làm</Text>
            <PillBadge label={String(byStatus('todo').length)} tone="gray" />
          </View>
          {byStatus('todo').map(taskCard)}
        </View>

        {/* Column 2 */}
        <View style={styles.kanbanCol}>
          <View style={styles.kanbanColHead}>
            <Text style={styles.kanbanColTitle}>Đang làm</Text>
            <PillBadge label={String(byStatus('in_progress').length)} tone="blue" />
          </View>
          {byStatus('in_progress').map(taskCard)}
        </View>

        {/* Column 3 */}
        <View style={styles.kanbanCol}>
          <View style={styles.kanbanColHead}>
            <Text style={styles.kanbanColTitle}>Đã xong</Text>
            <PillBadge label={String(byStatus('done').length)} tone="green" />
          </View>
          {byStatus('done').map(taskCard)}
        </View>
      </ScrollView>

      <View style={{ marginTop: SPACING.sm, gap: 10 }}>
        <PrimaryButton
          title="+ Thêm việc"
          onPress={() => navigate('u06_add_task')}
        />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <SecondaryButton
            title="Chat nhóm"
            icon="chatbubble-outline"
            style={{ flex: 1 }}
            onPress={() => navigate('u35_group_chat')}
          />
          <SecondaryButton
            title="Tiến độ"
            icon="bar-chart-outline"
            style={{ flex: 1 }}
            onPress={() => navigate('u36_progress_report')}
          />
        </View>
      </View>
    </ScreenShell>
  );
};

// 5. Bảng việc nhóm
export const U05GroupBoardScreen: React.FC = () => <KanbanBoardView synced={false} />;

// 6. Thêm nhiệm vụ (fixed uniform full-width cards)
export const U06AddTaskScreen: React.FC = () => {
  const { goBack, showToast, navigate,selectedGroupId } = useNav();
  const [priority, setPriority] = useState<'Thấp' | 'Trung bình' | 'Cao'>('Trung bình');
  const [title,setTitle]=useState('');const [description,setDescription]=useState('');const [dueDate,setDueDate]=useState('');const [attachmentUrl,setAttachmentUrl]=useState('');const [members,setMembers]=useState<GroupMember[]>([]);const [assigneeId,setAssigneeId]=useState<string|undefined>(undefined);const [busy,setBusy]=useState(false);
  useEffect(()=>{if(!selectedGroupId)return;let active=true;api.groups.members(selectedGroupId).then(r=>{if(active){setMembers(r.items);if(r.items[0])setAssigneeId(r.items[0].accountId)}}).catch(()=>undefined);return()=>{active=false}},[selectedGroupId]);

  return (
    <ScreenShell
      title="Thêm nhiệm vụ"
      subtitle="Tạo việc mới cho nhóm học"
      footer={
        <PrimaryButton
          title={busy?'Đang tạo...':'Tạo nhiệm vụ'}
          icon="checkmark"
          onPress={async()=>{if(!selectedGroupId){showToast('Hãy chọn nhóm trước.');return}try{setBusy(true);const parsedDue=dueDate.trim()?new Date(`${dueDate.trim()}T23:59:00`):undefined;await api.groups.createPost(selectedGroupId,'task',`[${priority}] ${title.trim()}${description.trim()?` — ${description.trim()}`:''}`,{assigneeId,dueAt:parsedDue&&!Number.isNaN(parsedDue.getTime())?parsedDue.toISOString():undefined,attachmentUrl:attachmentUrl.trim()||undefined});showToast('Đã tạo việc nhóm');navigate('u05_group_board')}catch{showToast('Không tạo được việc nhóm.')}finally{setBusy(false)}}}
        />
      }
    >
      <LinearGradient colors={['#155EEF', '#0B46C6']} style={styles.contextBanner}>
        <View style={styles.contextIcon}>
          <Ionicons name="people-outline" size={20} color="#FFFFFF" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.contextLabel}>Bạn đang tạo việc cho</Text>
          <Text style={styles.contextTitle}>Nhóm đã chọn</Text>
        </View>
      </LinearGradient>

      <InputField
        label="Tên nhiệm vụ"
        value={title}
        onChangeText={setTitle}
        helper="Viết ngắn gọn để cả nhóm dễ hiểu"
        icon="create-outline"
      />

      <Card>
        <View style={[styles.rowBetween, { marginBottom: 10 }]}>
          <Text style={styles.inputLabel}>Người phụ trách</Text>
          <PillBadge label={`${members.length} thành viên`} tone="blue" icon="people-outline" />
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {members.map((m) => (
            <TouchableOpacity
              key={m.accountId}
              onPress={() => setAssigneeId(m.accountId)}
              style={[styles.priorityChip, assigneeId === m.accountId && { borderColor: COLORS.primary, backgroundColor: COLORS.primarySoft }]}
            >
              <Text style={{ fontSize: 13, fontWeight: '600', color: COLORS.text }}>{m.displayName}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Card>

      <InputField label="Hạn hoàn thành (YYYY-MM-DD)" value={dueDate} onChangeText={setDueDate} placeholder="2026-12-25" icon="calendar-outline" />

      <Card>
        <View style={{ paddingTop: 4 }}>
          <Text style={[styles.inputLabel, { marginBottom: 8 }]}>Độ ưu tiên</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {(['Thấp', 'Trung bình', 'Cao'] as const).map((p) => {
              const active = priority === p;
              const tone = p === 'Cao' ? 'red' : p === 'Trung bình' ? 'amber' : 'gray';
              return (
                <TouchableOpacity
                  key={p}
                  onPress={() => setPriority(p)}
                  style={[
                    styles.priorityChip,
                    active && { borderColor: COLORS.primary, backgroundColor: COLORS.primarySoft },
                  ]}
                >
                  <PillBadge label={p} tone={tone} />
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </Card>

      <InputField
        label="Mô tả / Tiêu chí hoàn thành"
        multiline
        value={description}
        onChangeText={setDescription}
        helper="Có thể thêm checklist sau khi tạo việc"
      />

      <InputField
        label="Link đính kèm (Figma / Tài liệu)"
        value={attachmentUrl}
        onChangeText={setAttachmentUrl}
        placeholder="https://..."
        icon="link-outline"
      />

      <TouchableOpacity onPress={goBack} style={{ alignItems: 'center', marginTop: 4 }}>
        <Text style={{ fontSize: 13, color: COLORS.textMuted }}>Huỷ bỏ</Text>
      </TouchableOpacity>
    </ScreenShell>
  );
};

// 7. Chi tiết công việc
export const U07TaskDetailScreen: React.FC = () => {
  const { navigate,showToast,selectedAssignmentId } = useNav();
  const [task,setTask]=useState<AssignmentRecord|null>(null);const [loading,setLoading]=useState(true);const [error,setError]=useState('');const [busy,setBusy]=useState(false);
  useEffect(()=>{if(!selectedAssignmentId)return;let active=true;api.assignments.get(selectedAssignmentId).then(result=>{if(active)setTask(result)}).catch(()=>{if(active)setError('Không tải được bài tập.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[selectedAssignmentId]);
  const start=async()=>{if(!task)return;try{setBusy(true);await api.assignments.start(task.id);setTask({...task,submissionStatus:'draft'});showToast('Đã bắt đầu làm bài')}catch{setError('Không bắt đầu được bài tập. Kiểm tra quyền ghi danh.')}finally{setBusy(false)}};

  return (
    <ScreenShell
      title="Chi tiết công việc"
      rightElement={
        <TouchableOpacity onPress={() => navigate('u38_edit_task')} style={styles.iconBtn}>
          <Ionicons name="create-outline" size={19} color={COLORS.primary} />
        </TouchableOpacity>
      }
      footer={
        <View style={{gap:8}}>{task?.submissionStatus===undefined&&<SecondaryButton title={busy?'Đang lưu...':'Bắt đầu làm'} onPress={start}/>}<PrimaryButton title="Nộp bài" icon="checkmark-circle-outline" onPress={() => navigate('u40_submit_draft')} /></View>
      }
    >
      {loading&&<Text>Đang tải bài tập...</Text>}{!!error&&<Text>{error}</Text>}
      <Text style={styles.screenH1}>{task?.title||'Chưa chọn bài tập'}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: SPACING.md }}>
        <PillBadge label="Bài tập" tone="blue" />
        <Text style={styles.rowSubtitle}>Môn học: {task?.courseId||'—'}</Text>
      </View>

      <KeyValueTable
        rows={[
          { label: 'Trạng thái', value: task?.submissionStatus==='submitted'?'Đã nộp':task?.submissionStatus==='draft'?'Đang làm':'Chưa nộp', pill: 'blue' },
          { label: 'Hạn chót', value: task?.dueAt?new Date(task.dueAt).toLocaleString('vi-VN'):'—', pill: 'amber' },
          { label: 'Mã môn', value: task?.courseId||'—' },
        ]}
      />

      <Card>
        <View style={[styles.rowBetween, { marginBottom: 8 }]}>
          <Text style={styles.rowTitle}>Việc con</Text>
          <Text style={styles.rowSubtitle}>Chưa có dữ liệu</Text>
        </View>
        <ProgressBar percent={0} />
      </Card>

      <Card>
        <View style={[styles.rowBetween, { marginBottom: 8 }]}>
          <Text style={styles.rowTitle}>Tệp đính kèm</Text>
          <TouchableOpacity onPress={() => navigate('u40_submit_draft')}>
            <Text style={styles.linkText}>Nộp bản nháp</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.rowSubtitle}>Chưa có tệp đính kèm.</Text>
      </Card>

      <Card onPress={() => navigate('u39_task_comments')}>
        <View style={styles.rowBetween}>
          <View style={styles.rowIconLeft}>
            <AvatarCircle initials="C" size={30} color={COLORS.primary} />
            <Text style={styles.rowSubtitle}>Xem bình luận bài tập</Text>
          </View>
          <Ionicons name="send" size={18} color={COLORS.primary} />
        </View>
      </Card>
    </ScreenShell>
  );
};

// 8. Tài liệu môn học (fixed full-width storage banner)
export const U08DocumentsScreen: React.FC = () => {
  const { navigate, showToast,setSelectedDocumentId } = useNav();
  const [docs,setDocs]=useState<DocumentRecord[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{let active=true;api.documents.list().then(result=>{if(active)setDocs(result.items)}).catch(()=>{if(active)setError('Không tải được tài liệu.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  return (
    <ScreenShell
      title="Tài liệu môn học"
      subtitle={`${docs.length} tệp`}
      showBack={false}
      userTab="docs"
      rightElement={
        <TouchableOpacity onPress={() => navigate('u45_upload_file')} style={styles.iconBtn}>
          <Ionicons name="cloud-upload-outline" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      }
    >
      <LinearGradient colors={['#155EEF', '#0B46C6']} style={styles.storageHero}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.storageHeroTitle}>Không gian học tập</Text>
            <Text style={styles.storageHeroSub}>{docs.length} metadata tệp đã đồng bộ</Text>
          </View>
          <TouchableOpacity
            onPress={async()=>{try{setLoading(true);const result=await api.documents.list();setDocs(result.items);setError('');showToast('Đã đồng bộ danh sách tài liệu')}catch{setError('Không đồng bộ được tài liệu.')}finally{setLoading(false)}}}
            style={styles.syncPill}
          >
            <Text style={styles.syncPillText}>Đồng bộ</Text>
          </TouchableOpacity>
        </View>
        <View style={{ marginTop: 12 }}>
          <View style={styles.storageTrack}>
            <View style={[styles.storageFill, { width: '0%' }]} />
          </View>
        </View>
      </LinearGradient>

      <View style={styles.searchBarRow}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => navigate('u48_search_home')}
          style={styles.searchFakeInput}
        >
          <Ionicons name="search-outline" size={18} color={COLORS.textMuted} />
          <Text style={styles.searchFakeText}>Tìm tài liệu, môn học...</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => navigate('u42_task_filter')}
          style={styles.filterSquareBtn}
        >
          <Ionicons name="options-outline" size={19} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <SectionHeader
        title="Thư mục gần đây"
        actionLabel="Xem tất cả"
        onAction={() => navigate('u44_lecture_slides')}
      />
      {loading&&<Text>Đang tải tài liệu...</Text>}{!!error&&<Text>{error}</Text>}
      <View style={{ flexDirection: 'row', gap: 12, marginBottom: SPACING.md }}>
        <Card style={{ flex: 1, marginBottom: 0 }} onPress={() => navigate('u44_lecture_slides')}>
          <View style={[styles.badgeSquare, { backgroundColor: COLORS.purpleSoft, marginBottom: 10 }]}>
            <Ionicons name="folder-outline" size={20} color={COLORS.purple} />
          </View>
          <Text style={styles.rowTitle}>Tài liệu riêng</Text>
          <Text style={styles.rowSubtitle}>{docs.filter(doc=>doc.visibility==='private').length} tệp</Text>
        </Card>
        <Card style={{ flex: 1, marginBottom: 0 }} onPress={() => navigate('u44_lecture_slides')}>
          <View style={[styles.badgeSquare, { backgroundColor: COLORS.tealSoft, marginBottom: 10 }]}>
            <Ionicons name="folder-outline" size={20} color={COLORS.teal} />
          </View>
          <Text style={styles.rowTitle}>Tài liệu nhóm</Text>
          <Text style={styles.rowSubtitle}>{docs.filter(doc=>doc.visibility==='group').length} tệp</Text>
        </Card>
      </View>

      <SectionHeader title="Vừa cập nhật" rightText="Mới nhất" />
      <Card>
        {docs.slice(0,3).map(doc=><ListRow key={doc.id} icon="document-text-outline" title={doc.title} subtitle={new Date(doc.createdAt).toLocaleDateString('vi-VN')} onPress={()=>{setSelectedDocumentId(doc.id);navigate('u14_file_preview')}}/>)}
        {!loading&&!error&&docs.length===0&&<Text>Chưa có tài liệu.</Text>}
      </Card>
    </ScreenShell>
  );
};

// 9. Onboarding
export const U09OnboardingScreen: React.FC = () => {
  const { navigate } = useNav();
  return (
    <ScreenShell
      showBack={false}
      rightElement={
        <TouchableOpacity onPress={() => navigate('u02_login')}>
          <Text style={styles.linkText}>Bỏ qua</Text>
        </TouchableOpacity>
      }
      footer={
        <PrimaryButton
          title="Tiếp theo →"
          onPress={() => navigate('u02_login')}
        />
      }
    >
      <View style={{ paddingTop: 12 }}>
        <IllustrationCard
          icon="calendar-outline"
          title="Quản lý lịch học dễ dàng"
          subtitle="Cập nhật thời khóa biểu, nhắc lịch thi và deadline theo thời gian thực."
        />
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 20 }}>
          <PillBadge label="Lịch học" tone="blue" icon="calendar-outline" />
          <PillBadge label="Deadline" tone="amber" icon="flag-outline" />
          <PillBadge label="Nhóm" tone="green" icon="people-outline" />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
          <View style={[styles.dot, { width: 22, backgroundColor: COLORS.primary }]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>
      </View>
    </ScreenShell>
  );
};

// 10. Nhóm học
export const U10GroupsListScreen: React.FC = () => {
  const { navigate,setSelectedGroupId } = useNav();
  const [groups,setGroups]=useState<StudyGroup[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{let active=true;api.groups.list().then(result=>{if(active)setGroups(result.items)}).catch(()=>{if(active)setError('Không tải được nhóm học.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  return (
    <ScreenShell title="Nhóm học" userTab="groups">
      {loading&&<Text>Đang tải nhóm học...</Text>}{!!error&&<Text>{error}</Text>}
      {groups.map(group=><Card key={group.id} tone="amber" onPress={() => {setSelectedGroupId(group.id);navigate('u05_group_board')}}>
        <View style={[styles.rowBetween, { marginBottom: 8 }]}>
          <View style={styles.rowIconLeft}>
            <View style={[styles.badgeSquare, { backgroundColor: '#FFFFFF' }]}>
              <Ionicons name="people-outline" size={20} color={COLORS.warning} />
            </View>
            <View>
              <Text style={styles.rowTitle}>{group.name} · {group.inviteCode}</Text>
              <Text style={styles.rowSubtitle}>{group.memberCount} thành viên</Text>
            </View>
          </View>
          <PillBadge label={group.role==='owner'?'Trưởng nhóm':'Thành viên'} tone="amber" />
        </View>
      </Card>)}
      {!loading&&!error&&groups.length===0&&<Text>Chưa tham gia nhóm học nào.</Text>}

      <View style={{ marginTop: SPACING.md, gap: 10 }}>
        <PrimaryButton
          title="Nhập mã nhóm"
          icon="key-outline"
          onPress={() => navigate('u11_join_group')}
        />
        <SecondaryButton
          title="+ Tạo nhóm mới"
          onPress={() => navigate('u31_create_group')}
        />
      </View>
    </ScreenShell>
  );
};

// 11. Tham gia nhóm
export const U11JoinGroupScreen: React.FC = () => {
  const { navigate, showToast, setSelectedGroupId } = useNav();
  const [code,setCode]=useState('');const [newGroupName,setNewGroupName]=useState('');const [busy,setBusy]=useState(false);
  return (
    <ScreenShell
      title="Tham gia nhóm"
      footer={
        <PrimaryButton
          title={busy?'Đang tham gia...':'Tham gia nhóm'}
          onPress={async()=>{try{setBusy(true);await api.groups.joinByCode(code);showToast('Đã tham gia nhóm');navigate('u10_groups_list')}catch{showToast('Mã nhóm không hợp lệ hoặc không thể tham gia.')}finally{setBusy(false)}}}
        />
      }
    >
      <InputField label="Mã nhóm" value={code} onChangeText={setCode} icon="people-outline" />
      <Card tone="amber">
        <View style={styles.rowIconLeft}>
          <View style={[styles.badgeSquare, { backgroundColor: '#FFFFFF' }]}>
            <Ionicons name="people-circle-outline" size={22} color={COLORS.warning} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowTitle}>Nhập mã lời mời</Text>
            <Text style={styles.rowSubtitle}>Nhóm sẽ xuất hiện sau khi tham gia thành công.</Text>
          </View>
        </View>
      </Card>
      <SectionHeader title="Hoặc tạo nhóm mới" />
      <InputField label="Tên nhóm" value={newGroupName} onChangeText={setNewGroupName} placeholder="Tên đồ án / môn học" icon="folder-open-outline" />
      <SecondaryButton
        title={busy ? 'Đang tạo...' : 'Tạo nhóm nhanh'}
        icon="add-circle-outline"
        onPress={async () => {
          if (!newGroupName.trim()) { showToast('Nhập tên nhóm trước khi tạo.'); return; }
          try {
            setBusy(true);
            const g = await api.groups.create({ name: newGroupName.trim() });
            setSelectedGroupId(g.id);
            showToast('Đã tạo nhóm mới');
            navigate('u32_invite_members');
          } catch { showToast('Không thể tạo nhóm.'); }
          finally { setBusy(false); }
        }}
      />
    </ScreenShell>
  );
};

// 12. Deadline
export const U12DeadlinesScreen: React.FC = () => {
  const { navigate,setSelectedAssignmentId } = useNav();
  const [now]=useState(()=>Date.now());
  const [tasks,setTasks]=useState<AssignmentRecord[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{let active=true;api.assignments.list().then(result=>{if(active)setTasks(result.items.filter(item=>item.submissionStatus!=='submitted'&&!!item.dueAt))}).catch(()=>{if(active)setError('Không tải được hạn nộp.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  return (
    <ScreenShell
      title="Deadline"
      subtitle={`${tasks.length} việc cần chú ý`}
      userTab="schedule"
      rightElement={
        <TouchableOpacity onPress={() => navigate('u42_task_filter')} style={styles.iconBtn}>
          <Ionicons name="filter-outline" size={19} color={COLORS.primary} />
        </TouchableOpacity>
      }
    >
      <View style={styles.weekStrip}>
        {Array.from({length:5},(_,i)=>{const date=new Date();date.setDate(date.getDate()+i);return date.getDate()}).map((d, i) => {
          const active = i === 0;
          const labels = ['T2', 'T3', 'T4', 'T5', 'T6'];
          return (
            <View key={d} style={[styles.dayChip, active && styles.dayChipActive]}>
              <Text style={[styles.dayChipLabel, active && { color: '#FFFFFF' }]}>{labels[i]}</Text>
              <Text style={[styles.dayChipNum, active && { color: '#FFFFFF' }]}>{d}</Text>
            </View>
          );
        })}
      </View>

      {loading&&<Text>Đang tải hạn nộp...</Text>}{!!error&&<Text>{error}</Text>}
      <Card tone="amber">
        <View style={styles.rowIconLeft}>
          <Ionicons name="flag" size={18} color={COLORS.warning} />
          <View>
            <Text style={[styles.rowTitle, { color: COLORS.warningText }]}>Ưu tiên hôm nay</Text>
            <Text style={styles.rowSubtitle}>{tasks.filter(task=>task.dueAt&&new Date(task.dueAt).getTime()-now<86400000).length} việc dưới 24 giờ</Text>
          </View>
        </View>
      </Card>

      <SectionHeader title="SẮP ĐẾN HẠN" />
      {tasks.map(task=><Card key={task.id} onPress={()=>{setSelectedAssignmentId(task.id);navigate('u07_task_detail')}}><View style={styles.rowBetween}><View><Text style={styles.rowTitle}>{task.title}</Text><Text style={styles.rowSubtitle}>{task.dueAt?new Date(task.dueAt).toLocaleString('vi-VN'):'—'}</Text></View><PillBadge label="Chưa nộp" tone="amber" /></View></Card>)}
      {!loading&&!error&&tasks.length===0&&<Text>Chưa có bài tập sắp đến hạn.</Text>}
    </ScreenShell>
  );
};

// 13. Chi tiết môn học
export const U13CourseDetailScreen: React.FC = () => {
  const { navigate,showToast,selectedCourseId } = useNav();
  const [tab, setTab] = useState('Tổng quan');
  const [course,setCourse]=useState<Course|null>(null);
  const [sections,setSections]=useState<SectionOffer[]>([]);const [sectionLoading,setSectionLoading]=useState(true);const [sectionError,setSectionError]=useState('');const [busySectionId,setBusySectionId]=useState('');
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  useEffect(()=>{let active=true;api.courses.list().then(result=>{if(active)setCourse(result.items.find(item=>item.id===selectedCourseId)||result.items[0]||null)}).catch(()=>{if(active)setError('Không tải được môn học.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[selectedCourseId]);
  useEffect(()=>{if(!course)return;let active=true;api.sections.forCourse(course.id).then(result=>{if(active)setSections(result.items)}).catch(()=>{if(active)setSectionError('Không tải được lớp học phần.')}).finally(()=>{if(active)setSectionLoading(false)});return()=>{active=false}},[course]);
  const changeSection=async(section:SectionOffer)=>{if(!course)return;try{setBusySectionId(section.id);setSectionError('');if(section.isEnrolled)await api.sections.unenroll(section.id);else await api.sections.enroll(section.id);const result=await api.sections.forCourse(course.id);setSections(result.items);showToast(section.isEnrolled?'Đã rút khỏi lớp':'Đã ghi danh lớp')}catch{setSectionError('Không ghi danh được. Kiểm tra sức chứa, trạng thái lớp và quyền đăng ký môn.')}finally{setBusySectionId('')}};
  return (
    <ScreenShell
      title="Chi tiết môn học"
      userTab="schedule"
      footer={
        <PrimaryButton
          title="Mở kho tài liệu môn"
          icon="folder-open-outline"
          onPress={() => navigate('u44_lecture_slides')}
        />
      }
    >
      {loading && <Text>Đang tải môn học...</Text>}
      {!!error && <Text>{error}</Text>}
      <Card>
        <View style={styles.rowIconLeft}>
          <View style={[styles.badgeSquare, { backgroundColor: COLORS.primarySoft }]}>
            <Ionicons name="book-outline" size={20} color={COLORS.primary} />
          </View>
          <View>
            <Text style={styles.rowTitle}>{course?`${course.title} (${course.code})`:'Chưa có môn học'}</Text>
            <Text style={styles.rowSubtitle}>{course?.credits ?? 0} tín chỉ</Text>
          </View>
        </View>
      </Card>

      <SegmentedTabs
        items={['Tổng quan', 'Bài tập', 'Tài liệu']}
        active={tab}
        onChange={(t) => {
          setTab(t);
          if (t === 'Tài liệu') navigate('u44_lecture_slides');
        }}
      />

      <KeyValueTable
        rows={[
          { label: 'Mã môn', value: course?.code || '—' },
          { label: 'Số tín chỉ', value: String(course?.credits ?? 0) },
          { label: 'Mô tả', value: course?.description || '—' },
        ]}
      />
      <SectionHeader title="Bài tập" actionLabel="Xem tất cả" onAction={()=>navigate('u43_my_tasks')} />
      <SectionHeader title="Lớp học phần" />
      {sectionLoading&&!!course&&<Text>Đang tải lớp học phần...</Text>}{!!sectionError&&<Text>{sectionError}</Text>}
      {!sectionLoading&&!sectionError&&!!course&&sections.length===0&&<Text>Chưa có lớp học phần cho môn này.</Text>}
      {sections.map(section=><Card key={section.id}><Text style={styles.rowTitle}>{section.code}</Text><Text style={styles.rowSubtitle}>{section.enrolledCount}/{section.capacity} sinh viên · {section.status==='open'?'Đang mở':'Đã đóng'}</Text><SecondaryButton title={busySectionId===section.id?'Đang lưu...':section.isEnrolled?'Rút khỏi lớp':'Ghi danh lớp'} onPress={()=>changeSection(section)}/></Card>)}
    </ScreenShell>
  );
};

// 14. Xem trước tệp
export const U14FilePreviewScreen: React.FC = () => {
  const { navigate, showToast,selectedDocumentId } = useNav();
  const [doc,setDoc]=useState<DocumentRecord|null>(null);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  const [saved,setSaved]=useState(false);const [sampleText,setSampleText]=useState('');
  useEffect(()=>{if(!selectedDocumentId)return;let active=true;Promise.all([api.documents.get(selectedDocumentId),api.documents.bookmarks()]).then(([result,bookmarks])=>{if(active){setDoc(result);setSaved(bookmarks.items.some(item=>item.id===result.id))}}).catch(()=>{if(active)setError('Không tải được tài liệu.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[selectedDocumentId]);
  const toggleSaved=async()=>{if(!doc)return;try{if(saved)await api.documents.unbookmark(doc.id);else await api.documents.bookmark(doc.id);setSaved(!saved)}catch{showToast('Không cập nhật được tài liệu đã lưu.')}};
  const download=async()=>{if(!doc)return;try{const file=await api.documents.mockDownload(doc.id);setSampleText(decodeURIComponent(file.downloadUrl.split(',').slice(1).join(',')));showToast('Đã nhận tệp mẫu từ máy chủ.')}catch{showToast('Không nhận được tệp mẫu.')}};
  return (
    <ScreenShell
      title="Xem trước tệp"
      rightElement={
        <TouchableOpacity onPress={() => navigate('u49_share_doc')} style={styles.iconBtn}>
          <Ionicons name="share-social-outline" size={19} color={COLORS.primary} />
        </TouchableOpacity>
      }
    >
      {loading&&<Text>Đang tải thông tin tài liệu...</Text>}{!!error&&<Text>{error}</Text>}
      <Card>
        <View style={styles.rowBetween}>
          <View style={styles.rowIconLeft}>
            <PillBadge label={doc?.mimeType.split('/').pop()?.toUpperCase()||'TỆP'} tone="red" />
            <View>
              <Text style={styles.rowTitle}>{doc?.title||'Chưa chọn tài liệu'}</Text>
              <Text style={styles.rowSubtitle}>{doc?new Date(doc.createdAt).toLocaleString('vi-VN'):'—'}</Text>
            </View>
          </View>
          <TouchableOpacity onPress={toggleSaved}><PillBadge label={saved?'Đã lưu':'Lưu tệp'} tone="green" icon="checkmark" /></TouchableOpacity>
        </View>
      </Card>

      <Card style={{ padding: 20 }}>
        <Text style={{ fontSize: 11, fontWeight: '700', color: COLORS.primary, letterSpacing: 1 }}>
          STUDYMATE
        </Text>
        <Text style={{ fontSize: 18, fontWeight: '800', color: COLORS.text, marginTop: 4, marginBottom: 14 }}>
          {doc?.title||'Chưa có nội dung xem trước'}
        </Text>
        <View style={{ backgroundColor: COLORS.primarySoft, borderRadius: 12, padding: 14, marginBottom: 16 }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: COLORS.primary }}>Mục tiêu chính</Text>
          <Text style={{ fontSize: 12.5, color: COLORS.textSecondary, marginTop: 4, lineHeight: 18 }}>
            {sampleText||'Nhấn Tải xuống để nhận nội dung tệp mẫu từ Mock Adapter.'}
          </Text>
        </View>
        <View style={{ gap: 10 }}>
          <View style={styles.skeletonBar} />
          <View style={[styles.skeletonBar, { width: '82%' }]} />
          <View style={[styles.skeletonBar, { width: '90%' }]} />
        </View>
        <View style={{ alignItems: 'center', marginTop: 24 }}>
          <PillBadge label={sampleText?'Bản mẫu':'Chưa tải bản mẫu'} tone="gray" />
        </View>
      </Card>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <SecondaryButton
          title="Tải xuống"
          icon="download-outline"
          style={{ flex: 1 }}
          onPress={download}
        />
        <SecondaryButton
          title="Chia sẻ"
          icon="share-outline"
          style={{ flex: 1 }}
          onPress={() => navigate('u49_share_doc')}
        />
      </View>
    </ScreenShell>
  );
};

// 15. Thành viên nhóm
export const U15GroupMembersScreen: React.FC = () => {
  const { navigate,selectedGroupId } = useNav();
  const [group,setGroup]=useState<StudyGroup|null>(null);const [members,setMembers]=useState<GroupMember[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{if(!selectedGroupId)return;let active=true;Promise.all([api.groups.get(selectedGroupId),api.groups.members(selectedGroupId)]).then(([g,m])=>{if(active){setGroup(g);setMembers(m.items)}}).catch(()=>{if(active)setError('Không tải được thành viên nhóm.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[selectedGroupId]);
  return (
    <ScreenShell
      title="Thành viên"
      subtitle={`${group?.name||'Nhóm'} · ${group?.inviteCode||'—'}`}
      userTab="groups"
      rightElement={
        <TouchableOpacity onPress={() => navigate('u32_invite_members')} style={styles.iconBtn}>
          <Ionicons name="person-add-outline" size={19} color={COLORS.primary} />
        </TouchableOpacity>
      }
    >
      {!selectedGroupId&&<Text>Chưa chọn nhóm.</Text>}{loading&&!!selectedGroupId&&<Text>Đang tải thành viên...</Text>}{!!error&&<Text>{error}</Text>}
      <LinearGradient colors={['#155EEF', '#0B46C6']} style={styles.storageHero}>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1 }}>
            <Text style={styles.storageHeroTitle}>{group?.name||'Đang tải nhóm...'}</Text>
            <Text style={styles.storageHeroSub}>{group?.memberCount||0} thành viên</Text>
          </View>
          <PillBadge label="Khỏe" tone="green" icon="checkmark-circle" />
        </View>
        <View style={{ marginTop: 12 }}>
          <View style={styles.storageTrack}>
            <View style={[styles.storageFill, { width: '0%' }]} />
          </View>
        </View>
      </LinearGradient>

      <View style={{ flexDirection: 'row', gap: 12, marginBottom: SPACING.md }}>
        <StatTile value={String(group?.memberCount||0)} label="Thành viên" tone="blue" />
        <StatTile value="—" label="Việc đã xong" tone="green" />
      </View>

      <SectionHeader
        title="THÀNH VIÊN"
        actionLabel="Hoạt động nhóm"
        onAction={() => navigate('u34_group_activity')}
      />
      <Card>
        {members.map(member=><ListRow key={member.accountId} title={member.displayName} subtitle={member.role==='owner'?'Trưởng nhóm':'Thành viên'} onPress={()=>navigate('u33_group_settings')} icon="person-outline" />)}
      </Card>
    </ScreenShell>
  );
};

// 16. Bảng việc (đã đồng bộ 80%)
export const U16GroupBoardSyncedScreen: React.FC = () => <KanbanBoardView synced />;

// 17. Thông báo (fixed active tab to home & clean header)
export const U17NotificationsScreen: React.FC = () => {
  const { showToast } = useNav();
  const [tab, setTab] = useState('Tất cả');
  const [items,setItems]=useState<NotificationRecord[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{let active=true;api.notifications.list().then(result=>{if(active)setItems(result.items)}).catch(()=>{if(active)setError('Không tải được thông báo.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  const read=async(item:NotificationRecord)=>{if(item.readAt)return;try{await api.notifications.markRead(item.id);setItems(current=>current.map(n=>n.id===item.id?{...n,readAt:new Date().toISOString()}:n))}catch{showToast('Không đánh dấu đã đọc được.')}};
  const remove=async(item:NotificationRecord)=>{try{await api.notifications.remove(item.id);setItems(current=>current.filter(n=>n.id!==item.id))}catch{showToast('Không xóa được thông báo.')}};
  const visible=items.filter(item=>tab==='Tất cả'||(tab==='Đã đọc'?Boolean(item.readAt):!item.readAt));
  return (
    <ScreenShell
      title="Thông báo"
      subtitle={`${items.filter(item=>!item.readAt).length} thông báo chưa đọc`}
      userTab="home"
    >
      <SegmentedTabs items={['Tất cả', 'Cần xử lý', 'Đã đọc']} active={tab} onChange={setTab} />
      {loading&&<Text>Đang tải thông báo...</Text>}{!!error&&<Text>{error}</Text>}
      {!loading&&!error&&visible.length===0&&<Text>Không có thông báo.</Text>}
      {visible.map(item=><Card key={item.id} tone={item.readAt?'blue':'red'} onPress={()=>void read(item)}><Text style={styles.rowTitle}>{item.title}</Text><Text style={styles.rowSubtitle}>{item.body}</Text><Text style={styles.rowSubtitle}>{new Date(item.createdAt).toLocaleString('vi-VN')} · {item.readAt?'Đã đọc':'Chạm để đánh dấu đã đọc'}</Text><SecondaryButton title="Xóa" onPress={()=>void remove(item)}/></Card>)}
    </ScreenShell>
  );
};

// 18. Cá nhân
export const U18ProfileScreen: React.FC = () => {
  const { navigate } = useNav();
  const [profile,setProfile]=useState<Profile|null>(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  useEffect(()=>{let active=true;api.profile.get().then(result=>{if(active)setProfile(result)}).catch(()=>{if(active)setError('Không tải được hồ sơ.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  return (
    <ScreenShell title="Cá nhân" showBack={false} userTab="profile">
      {loading && <Text>Đang tải hồ sơ...</Text>}
      {!!error && <Text>{error}</Text>}
      <LinearGradient colors={['#155EEF', '#0B46C6']} style={styles.profileBanner}>
        <AvatarCircle initials={profile?.displayName?.slice(0,2).toUpperCase()||'?'} size={58} color="rgba(255,255,255,0.22)" />
        <Text style={styles.profileBannerName}>{profile?.displayName||'Người dùng'}</Text>
        <Text style={styles.profileBannerMeta}>
          MSSV: {profile?.studentCode||'—'}
        </Text>
      </LinearGradient>

      <Card>
        <ListRow
          icon="person-outline"
          title="Thông tin cá nhân"
          onPress={() => navigate('u50_personal_info')}
        />
        <ListRow
          icon="book-outline"
          iconColor={COLORS.warning}
          title="Môn học đã đăng ký"
          onPress={() => navigate('u52_registered_courses')}
        />
        <ListRow
          icon="people-outline"
          iconColor={COLORS.teal}
          title="Nhóm của tôi"
          onPress={() => navigate('u10_groups_list')}
        />
        <ListRow
          icon="bookmark-outline"
          iconColor={COLORS.purple}
          title="Tài liệu đã lưu"
          onPress={() => navigate('u46_saved_docs')}
        />
        <ListRow
          icon="notifications-outline"
          iconColor={COLORS.primary}
          title="Cài đặt nhắc việc"
          onPress={() => navigate('u53_reminder_settings')}
        />
        <ListRow
          icon="globe-outline"
          iconColor={COLORS.textSecondary}
          title="Ngôn ngữ & giao diện"
          onPress={() => navigate('u55_language_theme')}
        />
        <ListRow
          icon="help-circle-outline"
          iconColor={COLORS.teal}
          title="Trợ giúp & hỗ trợ"
          onPress={() => navigate('u57_help_support')}
        />
        <ListRow
          icon="log-out-outline"
          danger
          title="Đăng xuất"
          onPress={() => navigate('u56_logout_modal')}
        />
      </Card>
    </ScreenShell>
  );
};

const styles = StyleSheet.create({
  splashWrap: { flex: 1, justifyContent: 'space-between', padding: 24, alignItems: 'center' },
  splashCenter: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  splashLogo: {
    width: 78,
    height: 78,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  splashTitle: { fontSize: 30, fontWeight: '800', color: '#FFFFFF' },
  splashSub: { fontSize: 14, color: 'rgba(255,255,255,0.85)', marginTop: 6 },
  splashCta: {
    height: 50,
    borderRadius: RADII.md,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashCtaText: { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  splashAdminLink: { alignItems: 'center', paddingVertical: 8 },
  splashAdminText: { fontSize: 13, color: 'rgba(255,255,255,0.85)', fontWeight: '600' },

  loginHero: {
    paddingTop: 54,
    paddingBottom: 46,
    alignItems: 'center',
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  loginHeroIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  loginHeroTitle: { fontSize: 24, fontWeight: '800', color: '#FFFFFF' },
  loginHeroSub: { fontSize: 13, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  cardHeading: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  cardSub: { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
  loginMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  linkText: { fontSize: 13, fontWeight: '600', color: COLORS.primary },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 4 },
  orLine: { flex: 1, height: 1, backgroundColor: COLORS.border },
  orText: { fontSize: 12, color: COLORS.textMuted },
  faceIdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 14,
  },
  faceIdText: { fontSize: 12, color: COLORS.textMuted },
  registerPrompt: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 10,
  },
  registerPromptText: { fontSize: 13, color: COLORS.textSecondary },

  homeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  homeUserLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  homeGreetingSub: { fontSize: 12, color: COLORS.textMuted },
  homeGreetingName: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    ...SHADOWS.card,
  },
  notifDot: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.danger,
  },
  heroClassCard: {
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOWS.hero,
  },
  heroClassTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#6CE9A6' },
  livePillText: { fontSize: 11.5, fontWeight: '700', color: '#FFFFFF' },
  heroClassNext: { fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  heroClassTime: { fontSize: 28, fontWeight: '800', color: '#FFFFFF', marginTop: 10 },
  heroClassName: { fontSize: 14, color: 'rgba(255,255,255,0.92)', marginTop: 2 },
  heroClassBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  heroClassRemain: { fontSize: 12.5, color: 'rgba(255,255,255,0.85)' },
  heroClassBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADII.pill,
  },
  heroClassBtnText: { fontSize: 12.5, fontWeight: '700', color: '#FFFFFF' },

  quickGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: SPACING.md,
  },
  quickItem: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 12,
    alignItems: 'center',
    ...SHADOWS.card,
  },
  quickIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    position: 'relative',
  },
  quickBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: COLORS.danger,
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  quickBadgeText: { fontSize: 10, fontWeight: '700', color: '#FFFFFF' },
  quickLabel: { fontSize: 11.5, fontWeight: '600', color: COLORS.text },

  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowIconLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  badgeSquare: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  rowSubtitle: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  percentBig: { fontSize: 18, fontWeight: '800', color: COLORS.primary },

  weekStrip: { flexDirection: 'row', gap: 8, marginBottom: SPACING.md },
  dayChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADII.sm + 2,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  dayChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  dayChipLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600' },
  dayChipNum: { fontSize: 15, fontWeight: '800', color: COLORS.text, marginTop: 2 },
  scheduleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: SPACING.sm + 2 },
  scheduleTime: { width: 42, fontSize: 11.5, fontWeight: '600', color: COLORS.textMuted, lineHeight: 16 },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 84,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.floating,
  },

  kanbanSummaryPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  kanbanRow: { gap: 12, paddingVertical: 4 },
  kanbanCol: {
    width: 210,
    backgroundColor: '#EEF2F8',
    borderRadius: RADII.md,
    padding: 10,
  },
  kanbanColHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingHorizontal: 2,
  },
  kanbanColTitle: { fontSize: 13.5, fontWeight: '700', color: COLORS.text },
  kanbanCardTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginTop: 8, marginBottom: 12 },
  kanbanCardFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  kanbanDate: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600' },

  contextBanner: {
    borderRadius: RADII.md,
    padding: SPACING.md + 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: SPACING.md,
  },
  contextIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contextLabel: { fontSize: 11.5, color: 'rgba(255,255,255,0.8)' },
  contextTitle: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  inputLabel: { fontSize: 12.5, fontWeight: '700', color: COLORS.textSecondary },
  addMemberCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priorityChip: {
    borderRadius: RADII.pill,
    borderWidth: 1.5,
    borderColor: 'transparent',
    padding: 2,
  },
  screenH1: { fontSize: 20, fontWeight: '800', color: COLORS.text, marginBottom: 6 },

  storageHero: {
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOWS.hero,
  },
  storageHeroTitle: { fontSize: 16, fontWeight: '800', color: '#FFFFFF' },
  storageHeroSub: { fontSize: 12.5, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  syncPill: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.pill,
  },
  syncPillText: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },
  storageTrack: { height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.25)', overflow: 'hidden' },
  storageFill: { height: 6, borderRadius: 3, backgroundColor: '#6CE9A6' },
  searchBarRow: { flexDirection: 'row', gap: 10, marginBottom: SPACING.md },
  searchFakeInput: {
    flex: 1,
    height: 44,
    borderRadius: RADII.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 8,
  },
  searchFakeText: { fontSize: 13.5, color: COLORS.textMuted },
  filterSquareBtn: {
    width: 44,
    height: 44,
    borderRadius: RADII.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#CBD5E1' },
  skeletonBar: { height: 10, borderRadius: 5, backgroundColor: '#EAEEF6', width: '100%' },
  profileBanner: {
    borderRadius: RADII.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.md,
    ...SHADOWS.hero,
  },
  profileBannerName: { fontSize: 18, fontWeight: '800', color: '#FFFFFF', marginTop: 10 },
  profileBannerMeta: { fontSize: 12.5, color: 'rgba(255,255,255,0.86)', marginTop: 3 },
});
