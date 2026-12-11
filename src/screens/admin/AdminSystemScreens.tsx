import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  AvatarCircle,
  Card,
  CheckboxRow,
  ConfirmModalOverlay,
  DangerOutlineButton,
  InputField,
  KeyValueTable,
  ListRow,
  PrimaryButton,
  ScreenShell,
  SecondaryButton,
  SectionHeader,
  ToggleRow,
} from '../../components/ui';
import { ADMIN_PROFILE } from '../../data/mockData';
import { useNav } from '../../navigation/NavigationContext';
import { COLORS, RADII, SHADOWS, SPACING } from '../../theme/tokens';

// 94. Cài đặt hệ thống
export const A94SystemSettingsScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  return (
    <ScreenShell title="Cài đặt hệ thống" showBack={false} isAdmin adminTab="system">
      <Card>
        <ListRow
          icon="school-outline"
          title="Thông tin trường & học kỳ"
          onPress={() => showToast('VKU · Học kỳ 1 2026-2027')}
        />
        <ListRow
          icon="sync-outline"
          iconColor={COLORS.warning}
          title="Đồng bộ SSO"
          onPress={() => navigate('a95_sso_sync')}
        />
        <ListRow
          icon="cloud-download-outline"
          iconColor={COLORS.success}
          title="Sao lưu & khôi phục"
          onPress={() => navigate('a96_backup_restore')}
        />
        <ListRow
          icon="people-outline"
          iconColor={COLORS.purple}
          title="Quản lý quản trị viên"
          onPress={() => navigate('a97_admins_list')}
        />
        <ListRow
          icon="shield-checkmark-outline"
          title="Chính sách bảo mật"
          onPress={() => navigate('a98_admin_profile')}
        />
      </Card>

      <Card>
        <ToggleRow icon="construct-outline" title="Chế độ bảo trì" defaultValue={false} />
        <ToggleRow icon="person-add-outline" iconColor={COLORS.warning} title="Cho phép đăng ký mới" defaultValue />
      </Card>

      <Card>
        <ListRow
          icon="list-outline"
          title="Nhật ký hoạt động"
          onPress={() => navigate('a93_activity_logs')}
        />
        <ListRow
          icon="person-circle-outline"
          title="Hồ sơ quản trị (Võ Hoài An)"
          onPress={() => navigate('a98_admin_profile')}
        />
      </Card>
    </ScreenShell>
  );
};

// 95. Đồng bộ SSO
export const A95SsoSyncScreen: React.FC = () => {
  const { showToast } = useNav();
  return (
    <ScreenShell
      title="Đồng bộ SSO"
      isAdmin
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <SecondaryButton
            title="Kiểm tra kết nối"
            style={{ flex: 1 }}
            onPress={() => showToast('Kết nối sso.vku.udn.vn ổn định (18ms)')}
          />
          <PrimaryButton
            title="Đồng bộ ngay"
            style={{ flex: 1 }}
            onPress={() => showToast('Đang đồng bộ dữ liệu từ VKU SSO...')}
          />
        </View>
      }
    >
      <Card tone="green">
        <ListRow
          icon="checkmark-circle-outline"
          iconColor={COLORS.success}
          title="Kết nối SSO VKU"
          subtitle="Lần đồng bộ cuối: 26/10 02:00"
          badge={{ label: 'Hoạt động', tone: 'green' }}
        />
      </Card>
      <InputField label="Máy chủ SSO" defaultValue="sso.vku.udn.vn" icon="server-outline" />
      <InputField label="Tần suất đồng bộ" defaultValue="Mỗi 24 giờ" icon="sync-outline" />
      <Card>
        <ToggleRow icon="calendar-outline" title="Đồng bộ thời khóa biểu" defaultValue />
        <ToggleRow icon="people-outline" iconColor={COLORS.warning} title="Đồng bộ danh sách sinh viên" defaultValue />
      </Card>
    </ScreenShell>
  );
};

// 96. Sao lưu & khôi phục
export const A96BackupRestoreScreen: React.FC = () => {
  const { showToast } = useNav();
  return (
    <ScreenShell
      title="Sao lưu & khôi phục"
      isAdmin
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <SecondaryButton
            title="Khôi phục"
            style={{ flex: 1 }}
            onPress={() => showToast('Chọn bản sao lưu để khôi phục')}
          />
          <PrimaryButton
            title="Sao lưu ngay"
            icon="checkmark"
            style={{ flex: 1 }}
            onPress={() => showToast('Đã tạo bản sao lưu mới (3.2 GB)')}
          />
        </View>
      }
    >
      <Card tone="green">
        <ListRow
          icon="cloud-done-outline"
          iconColor={COLORS.success}
          title="Bản sao lưu gần nhất"
          subtitle="26/10/2026 03:00 · 3.2 GB"
          badge={{ label: 'Thành công', tone: 'green' }}
        />
      </Card>
      <Card>
        <ToggleRow icon="time-outline" title="Sao lưu tự động hàng ngày" defaultValue />
      </Card>
      <InputField label="Giờ sao lưu" defaultValue="03:00" icon="alarm-outline" />
      <SectionHeader title="Lịch sử sao lưu" />
      <Card tone="green">
        <ListRow
          icon="archive-outline"
          iconColor={COLORS.success}
          title="25/10/2026 03:00"
          subtitle="3.1 GB"
          badge={{ label: 'Thành công', tone: 'green' }}
        />
      </Card>
      <Card tone="green">
        <ListRow
          icon="archive-outline"
          iconColor={COLORS.success}
          title="24/10/2026 03:00"
          subtitle="3.1 GB"
          badge={{ label: 'Thành công', tone: 'green' }}
        />
      </Card>
    </ScreenShell>
  );
};

// 97. Quản trị viên
export const A97AdminsListScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  return (
    <ScreenShell
      title="Quản trị viên"
      isAdmin
      footer={
        <PrimaryButton
          title="+ Mời quản trị viên"
          onPress={() => showToast('Gửi lời mời quản trị viên mới')}
        />
      }
    >
      <Card>
        <ListRow
          icon="shield-checkmark-outline"
          title="Võ Hoài An"
          subtitle="Super Admin · Phòng Đào tạo"
          badge={{ label: 'Super', tone: 'blue' }}
          onPress={() => navigate('a98_admin_profile')}
        />
        <ListRow
          icon="person-outline"
          iconColor={COLORS.success}
          title="Đặng Thu Hà"
          subtitle="Admin · Khoa CNTT"
          badge={{ label: 'Admin', tone: 'blue' }}
          onPress={() => navigate('a98_admin_profile')}
        />
        <ListRow
          icon="person-outline"
          iconColor={COLORS.purple}
          title="Lý Quốc Khánh"
          subtitle="Admin · Khoa Kinh tế số"
          badge={{ label: 'Admin', tone: 'blue' }}
          onPress={() => navigate('a98_admin_profile')}
        />
        <ListRow
          icon="person-outline"
          iconColor={COLORS.textMuted}
          title="Hồ Minh Châu"
          subtitle="Admin · Phòng CTSV"
          badge={{ label: 'Tạm dừng', tone: 'gray' }}
          onPress={() => navigate('a98_admin_profile')}
        />
      </Card>
    </ScreenShell>
  );
};

// 98. Hồ sơ quản trị
export const A98AdminProfileScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  return (
    <ScreenShell title="Hồ sơ quản trị" isAdmin adminTab="system">
      <LinearGradient colors={['#155EEF', '#0B46C6']} style={styles.hero}>
        <AvatarCircle initials={ADMIN_PROFILE.initials} size={56} color="rgba(255,255,255,0.22)" />
        <Text style={styles.heroName}>{ADMIN_PROFILE.name}</Text>
        <Text style={styles.heroSub}>{ADMIN_PROFILE.role}</Text>
      </LinearGradient>

      <KeyValueTable
        rows={[
          { label: 'Email', value: ADMIN_PROFILE.email },
          { label: 'Đăng nhập gần nhất', value: ADMIN_PROFILE.lastLogin },
          { label: 'Xác thực 2 lớp', value: 'Đã bật', pill: 'green' },
        ]}
      />

      <Card>
        <ListRow
          icon="key-outline"
          iconColor={COLORS.success}
          title="Đổi mật khẩu"
          onPress={() => navigate('a99_admin_change_password')}
        />
        <ListRow
          icon="phone-portrait-outline"
          iconColor={COLORS.purple}
          title="Thiết bị tin cậy"
          onPress={() => showToast('2 thiết bị đang tin cậy')}
        />
        <ListRow
          icon="list-outline"
          title="Nhật ký của tôi"
          onPress={() => navigate('a93_activity_logs')}
        />
      </Card>

      <DangerOutlineButton
        title="Đăng xuất"
        icon="log-out-outline"
        onPress={() => navigate('a100_admin_logout_modal')}
      />
    </ScreenShell>
  );
};

// 99. Đổi mật khẩu Admin
export const A99AdminChangePasswordScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  return (
    <ScreenShell
      title="Đổi mật khẩu"
      isAdmin
      footer={
        <PrimaryButton
          title="Cập nhật mật khẩu"
          icon="checkmark"
          onPress={() => {
            showToast('Đã cập nhật mật khẩu quản trị');
            goBack();
          }}
        />
      }
    >
      <InputField label="Mật khẩu hiện tại" defaultValue="1234567890" icon="lock-closed-outline" secure />
      <InputField label="Mật khẩu mới" defaultValue="Admin@VKU2026!" icon="lock-closed-outline" secure />
      <InputField label="Nhập lại mật khẩu mới" defaultValue="Admin@VKU2026!" icon="lock-closed-outline" secure />
      <Card>
        <CheckboxRow label="Tối thiểu 12 ký tự" defaultChecked />
        <CheckboxRow label="Có chữ hoa, chữ số và ký tự đặc biệt" defaultChecked />
      </Card>
      <Card>
        <ToggleRow icon="shield-outline" title="Đăng xuất mọi thiết bị khác" defaultValue />
      </Card>
    </ScreenShell>
  );
};

// 100. Modal Đăng xuất quản trị
export const A100AdminLogoutModalScreen: React.FC = () => {
  const { goBack, reset, showToast } = useNav();
  return (
    <ConfirmModalOverlay
      backdrop={<A98AdminProfileScreen />}
      icon="log-out-outline"
      title="Đăng xuất quản trị?"
      message="Phiên làm việc sẽ kết thúc trên thiết bị này. Thiết bị tin cậy vẫn được ghi nhớ."
      confirmLabel="Đăng xuất"
      onCancel={goBack}
      onConfirm={() => {
        showToast('Đã đăng xuất tài khoản quản trị');
        reset('a61_admin_login');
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
