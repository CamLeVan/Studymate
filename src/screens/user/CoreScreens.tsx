import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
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
import { GROUP_MEMBERS, USER_PROFILE } from '../../data/mockData';
import { useNav } from '../../navigation/NavigationContext';
import { COLORS, RADII, SHADOWS, SPACING } from '../../theme/tokens';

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
                defaultValue={USER_PROFILE.loginEmail}
                icon="mail-outline"
                keyboardType="email-address"
              />
              <InputField
                label="Mật khẩu"
                defaultValue="12345678"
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
                title="Đăng nhập"
                icon="arrow-forward"
                onPress={() => {
                  showToast('Đăng nhập thành công');
                  navigate('u03_home');
                }}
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
                  showToast('Đang xác thực SSO VKU...');
                  navigate('u03_home');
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
  const { navigate } = useNav();
  return (
    <ScreenShell showBack={false} userTab="home">
      <View style={styles.homeHeader}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => navigate('u18_profile')}
          style={styles.homeUserLeft}
        >
          <AvatarCircle initials={USER_PROFILE.initials} size={42} />
          <View>
            <Text style={styles.homeGreetingSub}>Xin chào,</Text>
            <Text style={styles.homeGreetingName}>{USER_PROFILE.name}!</Text>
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
            <View style={styles.notifDot} />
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
            <Text style={styles.livePillText}>Đang diễn ra</Text>
          </View>
          <Text style={styles.heroClassNext}>Buổi học kế tiếp</Text>
        </View>
        <Text style={styles.heroClassTime}>07:30 – 09:00</Text>
        <Text style={styles.heroClassName}>Thiết kế UX/UI · Phòng A302</Text>
        <View style={styles.heroClassBottom}>
          <Text style={styles.heroClassRemain}>Còn 35 phút</Text>
          <TouchableOpacity
            onPress={() => navigate('u13_course_detail')}
            style={styles.heroClassBtn}
          >
            <Text style={styles.heroClassBtnText}>Xem chi tiết</Text>
            <Ionicons name="chevron-forward" size={14} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <View style={styles.quickGrid}>
        {[
          { label: 'Đồ án UX/UI', icon: 'folder-outline' as const, color: COLORS.primary, target: 'u05_group_board' as const },
          { label: 'Nhóm mới', icon: 'add-circle-outline' as const, color: COLORS.teal, target: 'u31_create_group' as const },
          { label: 'Thông báo', icon: 'notifications-outline' as const, color: COLORS.warning, badge: '3', target: 'u17_notifications' as const },
          { label: 'Tài liệu', icon: 'document-text-outline' as const, color: COLORS.purple, target: 'u08_documents' as const },
        ].map((q) => (
          <TouchableOpacity
            key={q.label}
            activeOpacity={0.78}
            onPress={() => navigate(q.target)}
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

      <Card tone="red" onPress={() => navigate('u07_task_detail')}>
        <View style={styles.rowBetween}>
          <View style={styles.rowIconLeft}>
            <View style={[styles.badgeSquare, { backgroundColor: COLORS.dangerSoft }]}>
              <Ionicons name="flag-outline" size={18} color={COLORS.danger} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Prototype Low-fi UX/UI</Text>
              <Text style={styles.rowSubtitle}>Đồ án nhóm 5</Text>
            </View>
          </View>
          <PillBadge label="Còn 23 giờ" tone="red" />
        </View>
      </Card>

      <Card tone="amber" onPress={() => navigate('u43_my_tasks')}>
        <View style={styles.rowBetween}>
          <View style={styles.rowIconLeft}>
            <View style={[styles.badgeSquare, { backgroundColor: COLORS.warningSoft }]}>
              <Ionicons name="calendar-outline" size={18} color={COLORS.warning} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Thực hành SQL Tuần 5</Text>
              <Text style={styles.rowSubtitle}>Môn Cơ sở dữ liệu</Text>
            </View>
          </View>
          <PillBadge label="Còn 2 ngày" tone="amber" />
        </View>
      </Card>

      <Card onPress={() => navigate('u05_group_board')}>
        <View style={[styles.rowBetween, { marginBottom: 8 }]}>
          <View>
            <Text style={styles.rowTitle}>Đồ án nhóm 5</Text>
            <Text style={styles.rowSubtitle}>Tiến độ chung · SM-892</Text>
          </View>
          <Text style={styles.percentBig}>65%</Text>
        </View>
        <ProgressBar percent={65} />
      </Card>
    </ScreenShell>
  );
};

// 4. Thời khóa biểu (Tuần)
export const U04ScheduleWeekScreen: React.FC = () => {
  const { navigate } = useNav();
  const [selectedDay, setSelectedDay] = useState(12);
  const days = [
    { d: 'T2', n: 12 },
    { d: 'T3', n: 13 },
    { d: 'T4', n: 14 },
    { d: 'T5', n: 15 },
    { d: 'T6', n: 16 },
    { d: 'T7', n: 17 },
  ];

  return (
    <View style={{ flex: 1 }}>
      <ScreenShell
        title="Thời khóa biểu"
        subtitle="Tuần 6 · 12 – 17 tháng 10"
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
            const active = item.n === selectedDay;
            return (
              <TouchableOpacity
                key={item.n}
                onPress={() => setSelectedDay(item.n)}
                style={[styles.dayChip, active && styles.dayChipActive]}
              >
                <Text style={[styles.dayChipLabel, active && { color: '#FFFFFF' }]}>{item.d}</Text>
                <Text style={[styles.dayChipNum, active && { color: '#FFFFFF' }]}>{item.n}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <SectionHeader title="Lịch trong tuần" rightText="3 buổi" />

        {[
          { time: '07:30\n09:00', name: 'Thiết kế UX/UI', room: 'Phòng A302 · Thứ Hai', status: 'Đang diễn ra', tone: 'green' as const, target: 'u13_course_detail' as const },
          { time: '09:15\n10:45', name: 'Mạng máy tính', room: 'Phòng A105 · Thứ Ba', status: 'Sắp tới', tone: 'blue' as const, target: 'u26_class_detail' as const },
          { time: '07:30\n09:00', name: 'Lập trình Web', room: 'Phòng C304 · Thứ Tư', status: 'Sắp tới', tone: 'blue' as const, target: 'u26_class_detail' as const },
        ].map((cls) => (
          <View key={cls.name} style={styles.scheduleRow}>
            <Text style={styles.scheduleTime}>{cls.time}</Text>
            <Card style={{ flex: 1, marginBottom: 0 }} onPress={() => navigate(cls.target)}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={styles.rowTitle}>{cls.name}</Text>
                  <Text style={styles.rowSubtitle}>
                    <Ionicons name="location-outline" size={12} color={COLORS.textMuted} /> {cls.room}
                  </Text>
                </View>
                <PillBadge label={cls.status} tone={cls.tone} />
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
  const { navigate } = useNav();
  const pct = synced ? 80 : 65;

  return (
    <ScreenShell
      title="Đồ án UX/UI"
      subtitle="SM-892 · Nhóm 5"
      userTab="groups"
      rightElement={<PillBadge label="SM-892" tone="blue" />}
    >
      <SegmentedTabs
        items={['Bảng việc', 'Thành viên', 'Tài liệu']}
        active="Bảng việc"
        onChange={(tab) => {
          if (tab === 'Thành viên') navigate('u15_group_members');
          if (tab === 'Tài liệu') navigate('u08_documents');
        }}
      />

      {synced ? (
        <Card tone="green" style={{ paddingVertical: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
            <Text style={{ fontSize: 13, fontWeight: '600', color: COLORS.successText }}>
              Đã đồng bộ lên nhóm · Tiến độ 80%
            </Text>
          </View>
        </Card>
      ) : (
        <Card>
          <View style={[styles.rowBetween, { marginBottom: 8 }]}>
            <Text style={styles.rowTitle}>Tiến độ chung cả nhóm</Text>
            <Text style={{ fontSize: 13.5, fontWeight: '700', color: COLORS.primary }}>
              {pct}% hoàn thành
            </Text>
          </View>
          <ProgressBar percent={pct} />
          <View style={styles.kanbanSummaryPills}>
            <PillBadge label="2 Đã xong" tone="green" icon="checkmark-circle-outline" />
            <PillBadge label="1 Đang làm" tone="blue" icon="time-outline" />
            <PillBadge label="1 Cần làm" tone="amber" icon="flag-outline" />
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
            <PillBadge label="1" tone="gray" />
          </View>
          <Card onPress={() => navigate('u07_task_detail')}>
            <PillBadge label="Design" tone="blue" />
            <Text style={styles.kanbanCardTitle}>Dựng Wireframe Home</Text>
            <View style={styles.kanbanCardFoot}>
              <Text style={styles.kanbanDate}>14/10</Text>
              <AvatarCircle initials="HN" size={24} color="#0E9384" />
            </View>
          </Card>
        </View>

        {/* Column 2 */}
        <View style={styles.kanbanCol}>
          <View style={styles.kanbanColHead}>
            <Text style={styles.kanbanColTitle}>Đang làm</Text>
            <PillBadge label="1" tone="blue" />
          </View>
          <Card onPress={() => navigate('u07_task_detail')}>
            <PillBadge label="UI" tone="teal" />
            <Text style={styles.kanbanCardTitle}>Dựng Prototype High-Fi</Text>
            <View style={styles.kanbanCardFoot}>
              <Text style={styles.kanbanDate}>15/10</Text>
              <AvatarCircle initials="TC" size={24} color={COLORS.primary} />
            </View>
          </Card>
        </View>

        {/* Column 3 */}
        <View style={styles.kanbanCol}>
          <View style={styles.kanbanColHead}>
            <Text style={styles.kanbanColTitle}>Đã xong</Text>
            <PillBadge label="2" tone="green" />
          </View>
          <Card onPress={() => navigate('u07_task_detail')}>
            <PillBadge label="Research" tone="purple" />
            <Text style={styles.kanbanCardTitle}>Nghiên cứu Persona</Text>
            <View style={styles.kanbanCardFoot}>
              <Text style={styles.kanbanDate}>10/10</Text>
              <AvatarCircle initials="LN" size={24} color="#7A5AF8" />
            </View>
          </Card>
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
  const { goBack, showToast, navigate } = useNav();
  const [priority, setPriority] = useState<'Thấp' | 'Trung bình' | 'Cao'>('Trung bình');

  return (
    <ScreenShell
      title="Thêm nhiệm vụ"
      subtitle="Đồ án UX/UI · Nhóm 5"
      footer={
        <PrimaryButton
          title="Tạo nhiệm vụ"
          icon="checkmark"
          onPress={() => {
            showToast('Đã tạo nhiệm vụ mới');
            navigate('u05_group_board');
          }}
        />
      }
    >
      <LinearGradient colors={['#155EEF', '#0B46C6']} style={styles.contextBanner}>
        <View style={styles.contextIcon}>
          <Ionicons name="people-outline" size={20} color="#FFFFFF" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.contextLabel}>Bạn đang tạo việc cho</Text>
          <Text style={styles.contextTitle}>Đồ án UX/UI · SM-892</Text>
        </View>
      </LinearGradient>

      <InputField
        label="Tên nhiệm vụ"
        defaultValue="Hoàn thiện luồng prototype"
        helper="Viết ngắn gọn để cả nhóm dễ hiểu"
        icon="create-outline"
      />

      <Card>
        <View style={[styles.rowBetween, { marginBottom: 10 }]}>
          <Text style={styles.inputLabel}>Người phụ trách</Text>
          <PillBadge label="2 người" tone="blue" icon="people-outline" />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <AvatarCircle initials="TC" size={34} color={COLORS.primary} />
          <AvatarCircle initials="LN" size={34} color="#7A5AF8" />
          <TouchableOpacity
            onPress={() => showToast('Chọn thêm thành viên')}
            style={styles.addMemberCircle}
          >
            <Ionicons name="add" size={18} color={COLORS.primary} />
          </TouchableOpacity>
          <Text style={{ fontSize: 13.5, fontWeight: '600', color: COLORS.text, marginLeft: 4 }}>
            Triệu, Linh
          </Text>
        </View>
      </Card>

      <Card>
        <TouchableOpacity
          onPress={() => showToast('Chọn hạn hoàn thành')}
          style={[styles.rowBetween, { paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border }]}
        >
          <View style={styles.rowIconLeft}>
            <View style={[styles.badgeSquare, { backgroundColor: COLORS.warningSoft }]}>
              <Ionicons name="calendar-outline" size={18} color={COLORS.warning} />
            </View>
            <View>
              <Text style={styles.rowSubtitle}>Hạn hoàn thành</Text>
              <Text style={styles.rowTitle}>Thứ Ba, 15 Th10 · 23:59</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
        </TouchableOpacity>

        <View style={{ paddingTop: 12 }}>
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
        defaultValue="Màn hình hoàn chỉnh, có prototype và được nhóm review."
        helper="Có thể thêm checklist sau khi tạo việc"
      />

      <Card tone="purple" onPress={() => showToast('Đính kèm link Figma hoặc Brief')}>
        <View style={styles.rowBetween}>
          <View style={styles.rowIconLeft}>
            <View style={[styles.badgeSquare, { backgroundColor: '#FFFFFF' }]}>
              <Ionicons name="link-outline" size={18} color={COLORS.purple} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: COLORS.purple }]}>Đính kèm brief hoặc Figma</Text>
              <Text style={styles.rowSubtitle}>Giúp mọi người bắt đầu đúng ngữ cảnh</Text>
            </View>
          </View>
          <Ionicons name="add" size={20} color={COLORS.purple} />
        </View>
      </Card>

      <TouchableOpacity onPress={goBack} style={{ alignItems: 'center', marginTop: 4 }}>
        <Text style={{ fontSize: 13, color: COLORS.textMuted }}>Huỷ bỏ</Text>
      </TouchableOpacity>
    </ScreenShell>
  );
};

// 7. Chi tiết công việc
export const U07TaskDetailScreen: React.FC = () => {
  const { navigate, showToast, subtasksDone, toggleSubtask } = useNav();
  const doneCount = (subtasksDone.sub1 ? 1 : 0) + (subtasksDone.sub2 ? 1 : 0);

  return (
    <ScreenShell
      title="Chi tiết công việc"
      rightElement={
        <TouchableOpacity onPress={() => navigate('u38_edit_task')} style={styles.iconBtn}>
          <Ionicons name="create-outline" size={19} color={COLORS.primary} />
        </TouchableOpacity>
      }
      footer={
        <PrimaryButton
          title="Đánh dấu hoàn thành"
          icon="checkmark-circle-outline"
          onPress={() => {
            showToast('Đã đồng bộ trạng thái hoàn thành');
            navigate('u16_group_board_synced');
          }}
        />
      }
    >
      <Text style={styles.screenH1}>Dựng Prototype Low-fi</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: SPACING.md }}>
        <PillBadge label="SM-892" tone="blue" />
        <Text style={styles.rowSubtitle}>Đồ án UX/UI (IT2040)</Text>
      </View>

      <KeyValueTable
        rows={[
          { label: 'Trạng thái', value: 'Đang làm', pill: 'blue' },
          { label: 'Hạn chót', value: '15/10 · Còn 2 ngày', pill: 'amber' },
          { label: 'Người phụ trách', value: 'Nguyễn Văn Quốc Triệu' },
        ]}
      />

      <Card>
        <View style={[styles.rowBetween, { marginBottom: 8 }]}>
          <Text style={styles.rowTitle}>Việc con ({doneCount}/2 hoàn thành)</Text>
          <Text style={styles.rowSubtitle}>{doneCount * 50}%</Text>
        </View>
        <ProgressBar percent={doneCount * 50} />
        <View style={{ marginTop: 10 }}>
          <CheckboxRow
            label="Dựng 5 màn hình chính"
            checked={subtasksDone.sub1}
            onToggle={() => toggleSubtask('sub1')}
          />
          <CheckboxRow
            label="Nối luồng tương tác Prototype"
            checked={subtasksDone.sub2}
            onToggle={() => toggleSubtask('sub2')}
          />
        </View>
      </Card>

      <Card>
        <View style={[styles.rowBetween, { marginBottom: 8 }]}>
          <Text style={styles.rowTitle}>Tệp đính kèm (2)</Text>
          <TouchableOpacity onPress={() => navigate('u40_submit_draft')}>
            <Text style={styles.linkText}>Nộp bản nháp</Text>
          </TouchableOpacity>
        </View>
        <ListRow
          icon="document-text-outline"
          title="Slide đề cương.pdf"
          subtitle="1.8 MB"
          onPress={() => navigate('u14_file_preview')}
        />
        <ListRow
          icon="link-outline"
          iconColor={COLORS.purple}
          title="Link Figma Prototype"
          subtitle="figma.com/design/N3ZU..."
          onPress={() => showToast('Đã mở liên kết Figma')}
        />
      </Card>

      <Card onPress={() => navigate('u39_task_comments')}>
        <View style={styles.rowBetween}>
          <View style={styles.rowIconLeft}>
            <AvatarCircle initials="C" size={30} color={COLORS.primary} />
            <Text style={styles.rowSubtitle}>Viết bình luận cho Triệu... (3 bình luận)</Text>
          </View>
          <Ionicons name="send" size={18} color={COLORS.primary} />
        </View>
      </Card>
    </ScreenShell>
  );
};

// 8. Tài liệu môn học (fixed full-width storage banner)
export const U08DocumentsScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  return (
    <ScreenShell
      title="Tài liệu môn học"
      subtitle="Học kỳ 1 · 18 tệp"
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
            <Text style={styles.storageHeroSub}>12,4 MB / 2 GB đã sử dụng</Text>
          </View>
          <TouchableOpacity
            onPress={() => showToast('Đã đồng bộ tài liệu mới nhất')}
            style={styles.syncPill}
          >
            <Text style={styles.syncPillText}>Đồng bộ</Text>
          </TouchableOpacity>
        </View>
        <View style={{ marginTop: 12 }}>
          <View style={styles.storageTrack}>
            <View style={[styles.storageFill, { width: '24%' }]} />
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
      <View style={{ flexDirection: 'row', gap: 12, marginBottom: SPACING.md }}>
        <Card style={{ flex: 1, marginBottom: 0 }} onPress={() => navigate('u44_lecture_slides')}>
          <View style={[styles.badgeSquare, { backgroundColor: COLORS.purpleSoft, marginBottom: 10 }]}>
            <Ionicons name="folder-outline" size={20} color={COLORS.purple} />
          </View>
          <Text style={styles.rowTitle}>Đồ án UX/UI</Text>
          <Text style={styles.rowSubtitle}>06 tệp</Text>
        </Card>
        <Card style={{ flex: 1, marginBottom: 0 }} onPress={() => navigate('u44_lecture_slides')}>
          <View style={[styles.badgeSquare, { backgroundColor: COLORS.tealSoft, marginBottom: 10 }]}>
            <Ionicons name="folder-outline" size={20} color={COLORS.teal} />
          </View>
          <Text style={styles.rowTitle}>Lập trình Web</Text>
          <Text style={styles.rowSubtitle}>04 tệp</Text>
        </Card>
      </View>

      <SectionHeader title="Vừa cập nhật" rightText="Mới nhất" />
      <Card>
        <ListRow
          icon="document-text-outline"
          iconColor={COLORS.danger}
          title="Brief đồ án nhóm.pdf"
          subtitle="Hôm nay · 2,4 MB"
          onPress={() => navigate('u14_file_preview')}
        />
        <ListRow
          icon="color-palette-outline"
          iconColor={COLORS.purple}
          title="High-Fi Prototype.fig"
          subtitle="Hôm qua · 1,8 MB"
          onPress={() => navigate('u49_share_doc')}
        />
        <ListRow
          icon="document-outline"
          iconColor={COLORS.primary}
          title="Ghi chú buổi họp.docx"
          subtitle="12 Th10 · 468 KB"
          onPress={() => navigate('u14_file_preview')}
        />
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
  const { navigate } = useNav();
  return (
    <ScreenShell title="Nhóm học" userTab="groups">
      <Card tone="amber" onPress={() => navigate('u05_group_board')}>
        <View style={[styles.rowBetween, { marginBottom: 8 }]}>
          <View style={styles.rowIconLeft}>
            <View style={[styles.badgeSquare, { backgroundColor: '#FFFFFF' }]}>
              <Ionicons name="people-outline" size={20} color={COLORS.warning} />
            </View>
            <View>
              <Text style={styles.rowTitle}>Đồ án UX/UI · SM-892</Text>
              <Text style={styles.rowSubtitle}>5 thành viên · Tiến độ 65%</Text>
            </View>
          </View>
          <PillBadge label="Còn 3 ngày" tone="amber" />
        </View>
        <ProgressBar percent={65} />
      </Card>

      <Card tone="amber" onPress={() => navigate('u05_group_board')}>
        <View style={[styles.rowBetween, { marginBottom: 8 }]}>
          <View style={styles.rowIconLeft}>
            <View style={[styles.badgeSquare, { backgroundColor: '#FFFFFF' }]}>
              <Ionicons name="code-slash-outline" size={20} color={COLORS.warning} />
            </View>
            <View>
              <Text style={styles.rowTitle}>Đồ án Lập trình Web</Text>
              <Text style={styles.rowSubtitle}>4 thành viên · Tiến độ 30%</Text>
            </View>
          </View>
          <PillBadge label="Còn 2 tuần" tone="amber" />
        </View>
        <ProgressBar percent={30} />
      </Card>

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
  const { navigate, showToast } = useNav();
  return (
    <ScreenShell
      title="Tham gia nhóm"
      footer={
        <PrimaryButton
          title="Tham gia nhóm"
          onPress={() => {
            showToast('Đã tham gia nhóm SM-892');
            navigate('u05_group_board');
          }}
        />
      }
    >
      <InputField label="Mã nhóm" defaultValue="SM-892" icon="people-outline" />
      <Card tone="amber">
        <View style={styles.rowIconLeft}>
          <View style={[styles.badgeSquare, { backgroundColor: '#FFFFFF' }]}>
            <Ionicons name="people-circle-outline" size={22} color={COLORS.warning} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowTitle}>Đồ án UX/UI · Lớp 23IT.B</Text>
            <Text style={styles.rowSubtitle}>
              Trưởng nhóm: Nguyễn Văn Quốc Triệu{'\n'}5 thành viên · Hạn chính 15/10/2026
            </Text>
          </View>
        </View>
      </Card>
      <SectionHeader title="Hoặc tạo nhóm mới" />
      <InputField label="Tên nhóm" placeholder="Tên đồ án / môn học" icon="folder-open-outline" />
    </ScreenShell>
  );
};

// 12. Deadline
export const U12DeadlinesScreen: React.FC = () => {
  const { navigate } = useNav();
  return (
    <ScreenShell
      title="Deadline"
      subtitle="Tuần này · 4 việc cần chú ý"
      userTab="schedule"
      rightElement={
        <TouchableOpacity onPress={() => navigate('u42_task_filter')} style={styles.iconBtn}>
          <Ionicons name="filter-outline" size={19} color={COLORS.primary} />
        </TouchableOpacity>
      }
    >
      <View style={styles.weekStrip}>
        {[14, 15, 16, 17, 18].map((d, i) => {
          const active = d === 15;
          const labels = ['T2', 'T3', 'T4', 'T5', 'T6'];
          return (
            <View key={d} style={[styles.dayChip, active && styles.dayChipActive]}>
              <Text style={[styles.dayChipLabel, active && { color: '#FFFFFF' }]}>{labels[i]}</Text>
              <Text style={[styles.dayChipNum, active && { color: '#FFFFFF' }]}>{d}</Text>
            </View>
          );
        })}
      </View>

      <Card tone="amber">
        <View style={styles.rowIconLeft}>
          <Ionicons name="flag" size={18} color={COLORS.warning} />
          <View>
            <Text style={[styles.rowTitle, { color: COLORS.warningText }]}>Ưu tiên hôm nay</Text>
            <Text style={styles.rowSubtitle}>01 việc chỉ còn dưới 24 giờ</Text>
          </View>
        </View>
      </Card>

      <SectionHeader title="HÔM NAY · THỨ BA, 15 TH10" />
      <Card onPress={() => navigate('u07_task_detail')}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.rowTitle}>Nộp bản High-Fi v1</Text>
            <Text style={styles.rowSubtitle}>23:59 · Đồ án UX/UI</Text>
          </View>
          <PillBadge label="Còn 8 giờ" tone="red" />
        </View>
      </Card>
      <Card onPress={() => navigate('u43_my_tasks')}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.rowTitle}>Ôn tập chương 3</Text>
            <Text style={styles.rowSubtitle}>23:59 · Lập trình Web</Text>
          </View>
          <PillBadge label="Còn 12 giờ" tone="amber" />
        </View>
      </Card>

      <SectionHeader title="TIẾP THEO" />
      <Card onPress={() => navigate('u43_my_tasks')}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.rowTitle}>Nộp báo cáo nhóm</Text>
            <Text style={styles.rowSubtitle}>T5 17/10 · 23:59 · Kỹ năng mềm</Text>
          </View>
          <PillBadge label="2 ngày" tone="blue" />
        </View>
      </Card>
    </ScreenShell>
  );
};

// 13. Chi tiết môn học
export const U13CourseDetailScreen: React.FC = () => {
  const { navigate } = useNav();
  const [tab, setTab] = useState('Tổng quan');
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
      <Card>
        <View style={styles.rowIconLeft}>
          <View style={[styles.badgeSquare, { backgroundColor: COLORS.primarySoft }]}>
            <Ionicons name="book-outline" size={20} color={COLORS.primary} />
          </View>
          <View>
            <Text style={styles.rowTitle}>Thiết kế UX/UI (IT2040)</Text>
            <Text style={styles.rowSubtitle}>3 tín chỉ</Text>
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
          { label: 'Giảng viên', value: 'ThS. Trần Lê Quỳnh' },
          { label: 'Lịch học', value: 'Thứ Hai · 07:30 – 09:00' },
          { label: 'Phòng', value: 'A302' },
        ]}
      />

      <SectionHeader title="Bài tập (3)" />
      <Card tone="amber" onPress={() => navigate('u07_task_detail')}>
        <Text style={styles.rowTitle}>Đồ án nhóm: Prototype Low-fi</Text>
        <Text style={styles.rowSubtitle}>Hạn 15/10/2026</Text>
      </Card>
      <Card tone="amber" onPress={() => navigate('u43_my_tasks')}>
        <Text style={styles.rowTitle}>Bài tập cá nhân 2</Text>
        <Text style={styles.rowSubtitle}>Hạn 20/10/2026</Text>
      </Card>
    </ScreenShell>
  );
};

// 14. Xem trước tệp
export const U14FilePreviewScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  return (
    <ScreenShell
      title="Xem trước tệp"
      rightElement={
        <TouchableOpacity onPress={() => navigate('u49_share_doc')} style={styles.iconBtn}>
          <Ionicons name="share-social-outline" size={19} color={COLORS.primary} />
        </TouchableOpacity>
      }
    >
      <Card>
        <View style={styles.rowBetween}>
          <View style={styles.rowIconLeft}>
            <PillBadge label="PDF" tone="red" />
            <View>
              <Text style={styles.rowTitle}>Brief đồ án nhóm.pdf</Text>
              <Text style={styles.rowSubtitle}>2,4 MB · Cập nhật 2 giờ trước</Text>
            </View>
          </View>
          <PillBadge label="Đã lưu" tone="green" icon="checkmark" />
        </View>
      </Card>

      <Card style={{ padding: 20 }}>
        <Text style={{ fontSize: 11, fontWeight: '700', color: COLORS.primary, letterSpacing: 1 }}>
          STUDYMATE
        </Text>
        <Text style={{ fontSize: 18, fontWeight: '800', color: COLORS.text, marginTop: 4, marginBottom: 14 }}>
          BRIEF ĐỒ ÁN UX/UI
        </Text>
        <View style={{ backgroundColor: COLORS.primarySoft, borderRadius: 12, padding: 14, marginBottom: 16 }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: COLORS.primary }}>Mục tiêu chính</Text>
          <Text style={{ fontSize: 12.5, color: COLORS.textSecondary, marginTop: 4, lineHeight: 18 }}>
            Giúp sinh viên chủ động theo dõi lịch học, bài tập nhóm và deadline một cách trực quan.
          </Text>
        </View>
        <View style={{ gap: 10 }}>
          <View style={styles.skeletonBar} />
          <View style={[styles.skeletonBar, { width: '82%' }]} />
          <View style={[styles.skeletonBar, { width: '90%' }]} />
        </View>
        <View style={{ alignItems: 'center', marginTop: 24 }}>
          <PillBadge label="Trang 1 / 12" tone="gray" />
        </View>
      </Card>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <SecondaryButton
          title="Tải xuống"
          icon="download-outline"
          style={{ flex: 1 }}
          onPress={() => showToast('Đã tải xuống Brief đồ án nhóm.pdf')}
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
  const { navigate } = useNav();
  return (
    <ScreenShell
      title="Thành viên"
      subtitle="Đồ án UX/UI · SM-892"
      userTab="groups"
      rightElement={
        <TouchableOpacity onPress={() => navigate('u32_invite_members')} style={styles.iconBtn}>
          <Ionicons name="person-add-outline" size={19} color={COLORS.primary} />
        </TouchableOpacity>
      }
    >
      <LinearGradient colors={['#155EEF', '#0B46C6']} style={styles.storageHero}>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1 }}>
            <Text style={styles.storageHeroTitle}>Nhóm 5 đang đúng tiến độ</Text>
            <Text style={styles.storageHeroSub}>5 thành viên · 65% hoàn thành</Text>
          </View>
          <PillBadge label="Khỏe" tone="green" icon="checkmark-circle" />
        </View>
        <View style={{ marginTop: 12 }}>
          <View style={styles.storageTrack}>
            <View style={[styles.storageFill, { width: '65%' }]} />
          </View>
        </View>
      </LinearGradient>

      <View style={{ flexDirection: 'row', gap: 12, marginBottom: SPACING.md }}>
        <StatTile value="05" label="Thành viên" tone="blue" />
        <StatTile value="11" label="Việc đã xong" tone="green" />
      </View>

      <SectionHeader
        title="THÀNH VIÊN"
        actionLabel="Hoạt động nhóm"
        onAction={() => navigate('u34_group_activity')}
      />
      <Card>
        {GROUP_MEMBERS.slice(0, 4).map((m) => (
          <ListRow
            key={m.id}
            title={m.name}
            subtitle={`${m.role} · ${m.openTasks} việc đang mở`}
            onPress={() => navigate('u33_group_settings')}
            iconColor={m.color}
            icon="person-outline"
          />
        ))}
      </Card>
    </ScreenShell>
  );
};

// 16. Bảng việc (đã đồng bộ 80%)
export const U16GroupBoardSyncedScreen: React.FC = () => <KanbanBoardView synced />;

// 17. Thông báo (fixed active tab to home & clean header)
export const U17NotificationsScreen: React.FC = () => {
  const { navigate } = useNav();
  const [tab, setTab] = useState('Tất cả');
  return (
    <ScreenShell
      title="Thông báo"
      subtitle="03 thông báo chưa đọc"
      userTab="home"
    >
      <SegmentedTabs items={['Tất cả', 'Cần xử lý', 'Đã đọc']} active={tab} onChange={setTab} />

      <Card tone="red" onPress={() => navigate('u12_deadlines')}>
        <View style={styles.rowBetween}>
          <View style={styles.rowIconLeft}>
            <Ionicons name="alert-circle" size={19} color={COLORS.danger} />
            <Text style={[styles.rowTitle, { color: COLORS.dangerText }]}>
              Một deadline cần bạn xác nhận hôm nay
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.danger} />
        </View>
      </Card>

      <SectionHeader title="HÔM NAY" />
      <Card tone="red" onPress={() => navigate('u07_task_detail')}>
        <Text style={styles.rowTitle}>Nhiệm vụ sắp đến hạn</Text>
        <Text style={styles.rowSubtitle}>High-Fi v1 còn 8 giờ. Hãy cập nhật tiến độ cho nhóm.</Text>
        <Text style={[styles.rowSubtitle, { color: COLORS.danger, marginTop: 4 }]}>08:42</Text>
      </Card>

      <Card tone="blue" onPress={() => navigate('u39_task_comments')}>
        <Text style={styles.rowTitle}>Triệu đã phản hồi</Text>
        <Text style={styles.rowSubtitle}>Đã thêm nhận xét vào Prototype - Màn 05.</Text>
        <Text style={[styles.rowSubtitle, { color: COLORS.primary, marginTop: 4 }]}>07:30</Text>
      </Card>

      <SectionHeader title="HÔM QUA" />
      <Card tone="purple" onPress={() => navigate('u14_file_preview')}>
        <Text style={styles.rowTitle}>Tài liệu mới được chia sẻ</Text>
        <Text style={styles.rowSubtitle}>Brief đồ án nhóm.pdf đã có trong thư viện chung.</Text>
        <Text style={[styles.rowSubtitle, { color: COLORS.purple, marginTop: 4 }]}>Hôm qua · 20:15</Text>
      </Card>
    </ScreenShell>
  );
};

// 18. Cá nhân
export const U18ProfileScreen: React.FC = () => {
  const { navigate } = useNav();
  return (
    <ScreenShell title="Cá nhân" showBack={false} userTab="profile">
      <LinearGradient colors={['#155EEF', '#0B46C6']} style={styles.profileBanner}>
        <AvatarCircle initials={USER_PROFILE.initials} size={58} color="rgba(255,255,255,0.22)" />
        <Text style={styles.profileBannerName}>{USER_PROFILE.name}</Text>
        <Text style={styles.profileBannerMeta}>
          MSSV: {USER_PROFILE.mssv} · {USER_PROFILE.faculty}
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
