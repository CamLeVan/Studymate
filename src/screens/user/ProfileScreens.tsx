import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  AvatarCircle,
  Card,
  CheckboxRow,
  ConfirmModalOverlay,
  IllustrationCard,
  InputField,
  KeyValueTable,
  ListRow,
  PillBadge,
  PrimaryButton,
  ScreenShell,
  SecondaryButton,
  SectionHeader,
  SegmentedTabs,
  SelectField,
  ToggleRow,
} from '../../components/ui';
import { USER_PROFILE } from '../../data/mockData';
import { useNav } from '../../navigation/NavigationContext';
import { COLORS, RADII, SHADOWS, SPACING } from '../../theme/tokens';
import { U18ProfileScreen } from './CoreScreens';

// 50. Thông tin cá nhân
export const U50PersonalInfoScreen: React.FC = () => {
  const { navigate } = useNav();
  return (
    <ScreenShell
      title="Thông tin cá nhân"
      footer={
        <PrimaryButton
          title="Chỉnh sửa hồ sơ"
          onPress={() => navigate('u51_edit_profile')}
        />
      }
    >
      <LinearGradient colors={['#155EEF', '#0B46C6']} style={styles.hero}>
        <AvatarCircle initials={USER_PROFILE.initials} size={56} color="rgba(255,255,255,0.22)" />
        <Text style={styles.heroName}>{USER_PROFILE.name}</Text>
        <Text style={styles.heroSub}>
          MSSV: {USER_PROFILE.mssv} · {USER_PROFILE.faculty}
        </Text>
        <View style={{ marginTop: 8 }}>
          <PillBadge label="Sinh viên" tone="blue" />
        </View>
      </LinearGradient>

      <KeyValueTable
        rows={[
          { label: 'Họ và tên', value: USER_PROFILE.name },
          { label: 'Ngày sinh', value: USER_PROFILE.dob },
          { label: 'Email', value: USER_PROFILE.email },
          { label: 'Số điện thoại', value: USER_PROFILE.phone },
          { label: 'Lớp', value: USER_PROFILE.className },
          { label: 'Khóa', value: USER_PROFILE.cohort },
        ]}
      />

      <SecondaryButton
        title="Đổi mật khẩu"
        icon="key-outline"
        onPress={() => navigate('u54_change_password')}
      />
    </ScreenShell>
  );
};

// 51. Chỉnh sửa hồ sơ
export const U51EditProfileScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  return (
    <ScreenShell
      title="Chỉnh sửa hồ sơ"
      rightElement={
        <TouchableOpacity
          onPress={() => {
            showToast('Đã lưu thay đổi hồ sơ');
            goBack();
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: '700', color: COLORS.primary }}>Lưu</Text>
        </TouchableOpacity>
      }
      footer={
        <PrimaryButton
          title="Lưu thay đổi"
          icon="checkmark"
          onPress={() => {
            showToast('Đã cập nhật hồ sơ');
            goBack();
          }}
        />
      }
    >
      <IllustrationCard icon="camera-outline" title="Ảnh đại diện · Chạm để đổi ảnh" />
      <InputField label="Họ và tên" defaultValue={USER_PROFILE.name} icon="person-outline" />
      <InputField label="Ngày sinh" defaultValue={USER_PROFILE.dob} icon="calendar-outline" />
      <InputField label="Số điện thoại" defaultValue={USER_PROFILE.phone} icon="call-outline" />
      <InputField
        label="Email (không thể sửa)"
        defaultValue={USER_PROFILE.email}
        icon="mail-outline"
      />
      <SelectField label="Lớp (đồng bộ SSO)" value={USER_PROFILE.className} icon="sync-outline" />
    </ScreenShell>
  );
};

// 52. Môn học đã đăng ký
export const U52RegisteredCoursesScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  const [tab, setTab] = React.useState('HK1 2026-27');
  return (
    <ScreenShell title="Môn học đã đăng ký" userTab="profile">
      <SegmentedTabs items={['HK1 2026-27', 'Đã học']} active={tab} onChange={setTab} />
      <Card>
        <ListRow
          icon="book-outline"
          title="Thiết kế UX/UI (IT2040)"
          subtitle="3 tín chỉ · Thứ Hai 07:30 · A302"
          onPress={() => navigate('u13_course_detail')}
        />
        <ListRow
          icon="globe-outline"
          title="Mạng máy tính"
          subtitle="3 tín chỉ · Thứ Ba 09:15 · A105"
          onPress={() => navigate('u13_course_detail')}
        />
        <ListRow
          icon="code-slash-outline"
          title="Lập trình Web"
          subtitle="3 tín chỉ · Thứ Tư 07:30 · C304"
          onPress={() => navigate('u13_course_detail')}
        />
        <ListRow
          icon="server-outline"
          title="Cơ sở dữ liệu"
          subtitle="3 tín chỉ · Thứ Năm 13:30 · B201"
          onPress={() => navigate('u13_course_detail')}
        />
      </Card>

      <KeyValueTable rows={[{ label: 'Tổng cộng', value: '12 tín chỉ · 4 môn' }]} />
      <SecondaryButton
        title="+ Đăng ký thêm môn"
        onPress={() => showToast('Cổng đăng ký tín chỉ mở theo lịch Phòng Đào tạo')}
      />
    </ScreenShell>
  );
};

// 53. Cài đặt nhắc việc
export const U53ReminderSettingsScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  return (
    <ScreenShell
      title="Cài đặt nhắc việc"
      footer={
        <PrimaryButton
          title="Lưu cài đặt"
          icon="checkmark"
          onPress={() => {
            showToast('Đã lưu cài đặt nhắc việc');
            goBack();
          }}
        />
      }
    >
      <Card>
        <ToggleRow icon="alarm-outline" title="Deadline gấp (dưới 24 giờ)" defaultValue />
        <ToggleRow icon="calendar-outline" iconColor={COLORS.warning} title="Deadline sắp tới (dưới 3 ngày)" defaultValue />
        <ToggleRow icon="checkmark-circle-outline" iconColor={COLORS.success} title="Việc mới được giao" defaultValue />
        <ToggleRow icon="chatbubble-outline" iconColor={COLORS.purple} title="Bình luận & nhận xét" defaultValue={false} />
        <ToggleRow icon="people-outline" title="Tiến độ nhóm" defaultValue />
      </Card>

      <SectionHeader title="Giờ yên tĩnh" />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <InputField label="Từ" defaultValue="22:00" icon="moon-outline" />
        </View>
        <View style={{ flex: 1 }}>
          <InputField label="Đến" defaultValue="06:30" icon="sunny-outline" />
        </View>
      </View>
    </ScreenShell>
  );
};

// 54. Đổi mật khẩu
export const U54ChangePasswordScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  return (
    <ScreenShell
      title="Đổi mật khẩu"
      footer={
        <PrimaryButton
          title="Cập nhật mật khẩu"
          icon="checkmark"
          onPress={() => {
            showToast('Đã cập nhật mật khẩu');
            goBack();
          }}
        />
      }
    >
      <InputField label="Mật khẩu hiện tại" defaultValue="12345678" icon="lock-closed-outline" secure />
      <InputField label="Mật khẩu mới" defaultValue="1234567890" icon="lock-closed-outline" secure />
      <InputField label="Nhập lại mật khẩu mới" defaultValue="1234567890" icon="lock-closed-outline" secure />
      <Card>
        <CheckboxRow label="Tối thiểu 8 ký tự" defaultChecked />
        <CheckboxRow label="Có chữ hoa và chữ số" defaultChecked />
        <CheckboxRow label="Khác mật khẩu cũ" defaultChecked />
      </Card>
    </ScreenShell>
  );
};

// 55. Ngôn ngữ & giao diện
export const U55LanguageThemeScreen: React.FC = () => {
  const {
    goBack,
    showToast,
    languageMode,
    setLanguageMode,
    themeMode,
    setThemeMode,
    fontSizeMode,
    setFontSizeMode,
  } = useNav();

  return (
    <ScreenShell
      title="Ngôn ngữ & giao diện"
      footer={
        <PrimaryButton
          title="Áp dụng"
          onPress={() => {
            showToast(`Đã áp dụng: ${languageMode} · ${themeMode} · Cỡ ${fontSizeMode}`);
            goBack();
          }}
        />
      }
    >
      <SectionHeader title="Ngôn ngữ" />
      <SegmentedTabs
        items={['Tiếng Việt', 'English']}
        active={languageMode}
        onChange={(v) => setLanguageMode(v as 'Tiếng Việt' | 'English')}
      />

      <SectionHeader title="Giao diện" />
      <SegmentedTabs
        items={['Sáng', 'Tối', 'Tự động']}
        active={themeMode}
        onChange={(v) => setThemeMode(v as 'Sáng' | 'Tối' | 'Tự động')}
      />

      <SectionHeader title="Cỡ chữ" />
      <SegmentedTabs
        items={['Nhỏ', 'Vừa', 'Lớn']}
        active={fontSizeMode}
        onChange={(v) => setFontSizeMode(v as 'Nhỏ' | 'Vừa' | 'Lớn')}
      />

      <Card>
        <ToggleRow icon="sparkles-outline" title="Giảm chuyển động" defaultValue={false} />
        <ToggleRow icon="contrast-outline" iconColor={COLORS.warning} title="Tương phản cao" defaultValue={false} />
      </Card>

      <IllustrationCard
        icon="phone-portrait-outline"
        title="Xem trước giao diện"
        subtitle={`${languageMode} · Giao diện ${themeMode} · Cỡ chữ ${fontSizeMode}`}
      />
    </ScreenShell>
  );
};

// 56. Modal xác nhận đăng xuất
export const U56LogoutModalScreen: React.FC = () => {
  const { goBack, reset, showToast } = useNav();
  return (
    <ConfirmModalOverlay
      backdrop={<U18ProfileScreen />}
      icon="log-out-outline"
      title="Đăng xuất?"
      message="Bạn sẽ cần đăng nhập lại bằng email sinh viên. Dữ liệu chưa đồng bộ sẽ được lưu trên thiết bị."
      confirmLabel="Đăng xuất"
      onCancel={goBack}
      onConfirm={() => {
        showToast('Đã đăng xuất');
        reset('u02_login');
      }}
    />
  );
};

const styles = StyleSheet.create({
  hero: {
    borderRadius: RADII.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.md,
    ...SHADOWS.hero,
  },
  heroName: { fontSize: 18, fontWeight: '800', color: '#FFFFFF', marginTop: 10 },
  heroSub: { fontSize: 12.5, color: 'rgba(255,255,255,0.86)', marginTop: 2 },
});
