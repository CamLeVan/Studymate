import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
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
  PillBadge,
  PrimaryButton,
  ProgressBar,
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

// 67. Quản lý người dùng
export const A67UsersListScreen: React.FC = () => {
  const { navigate } = useNav();
  const [tab, setTab] = useState('Tất cả');
  const users = [
    { initials: 'VA', name: 'Nguyễn Văn A', meta: '23123456 · 23IT.B', badge: 'Hoạt động', tone: 'green' as const },
    { initials: 'VC', name: 'Lê Văn Cầm', meta: '23123470 · 23IT.B', badge: 'Hoạt động', tone: 'green' as const },
    { initials: 'TT', name: 'Trần Thu Trang', meta: 'Giảng viên · Khoa CNTT', badge: 'GV', tone: 'blue' as const },
    { initials: 'MT', name: 'Phạm Minh Tuấn', meta: '22123011 · 22IT.A', badge: 'Đã khóa', tone: 'red' as const },
  ];

  return (
    <ScreenShell
      title="Quản lý người dùng"
      showBack={false}
      isAdmin
      adminTab="users"
      rightElement={
        <TouchableOpacity onPress={() => navigate('a73_filter_users')} style={styles.iconBtn}>
          <Ionicons name="filter-outline" size={19} color={COLORS.primary} />
        </TouchableOpacity>
      }
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <SecondaryButton
            title="Nhập CSV"
            icon="cloud-upload-outline"
            style={{ flex: 1 }}
            onPress={() => navigate('a70_import_users')}
          />
          <PrimaryButton
            title="+ Thêm người dùng"
            style={{ flex: 2 }}
            onPress={() => navigate('a69_add_user')}
          />
        </View>
      }
    >
      <InputField placeholder="Tìm theo tên, MSSV, email..." icon="search-outline" />
      <SegmentedTabs items={['Tất cả', 'Sinh viên', 'Giảng viên', 'Admin']} active={tab} onChange={setTab} />
      <Card>
        {users.map((u) => (
          <ListRow
            key={u.name}
            icon="person-outline"
            title={u.name}
            subtitle={u.meta}
            badge={{ label: u.badge, tone: u.tone }}
            onPress={() => navigate('a68_user_detail')}
          />
        ))}
      </Card>
    </ScreenShell>
  );
};

// 68. Chi tiết người dùng
export const A68UserDetailScreen: React.FC = () => {
  const { navigate } = useNav();
  return (
    <ScreenShell
      title="Chi tiết người dùng"
      isAdmin
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <DangerOutlineButton
            title="Khóa tài khoản"
            style={{ flex: 1 }}
            onPress={() => navigate('a72_lock_user_modal')}
          />
          <PrimaryButton
            title="Chỉnh sửa"
            style={{ flex: 1 }}
            onPress={() => navigate('a69_add_user')}
          />
        </View>
      }
    >
      <LinearGradient colors={['#155EEF', '#0B46C6']} style={styles.hero}>
        <AvatarCircle initials={USER_PROFILE.initials} size={54} color="rgba(255,255,255,0.22)" />
        <Text style={styles.heroName}>{USER_PROFILE.name}</Text>
        <Text style={styles.heroSub}>MSSV {USER_PROFILE.mssv} · Sinh viên</Text>
        <View style={{ marginTop: 8 }}>
          <PillBadge label="Hoạt động" tone="green" />
        </View>
      </LinearGradient>

      <KeyValueTable
        rows={[
          { label: 'Email', value: USER_PROFILE.email },
          { label: 'Lớp · Khoa', value: `${USER_PROFILE.className} · CNTT` },
          { label: 'Đăng nhập gần nhất', value: '26/10/2026 08:12' },
          { label: 'Số nhóm tham gia', value: '2' },
          { label: 'Việc hoàn thành', value: '14 / 18' },
        ]}
      />

      <SecondaryButton
        title="Phân quyền & vai trò"
        icon="shield-checkmark-outline"
        onPress={() => navigate('a71_roles_permissions')}
      />
    </ScreenShell>
  );
};

// 69. Thêm người dùng
export const A69AddUserScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  const [role, setRole] = useState('Sinh viên');
  return (
    <ScreenShell
      title="Thêm người dùng"
      isAdmin
      footer={
        <PrimaryButton
          title="Lưu người dùng"
          icon="checkmark"
          onPress={() => {
            showToast('Đã lưu người dùng mới');
            goBack();
          }}
        />
      }
    >
      <InputField label="Họ và tên" defaultValue="Hồ Minh Châu" icon="person-outline" />
      <InputField label="Email" defaultValue="chau.hm@vku.udn.vn" icon="mail-outline" />
      <InputField label="MSSV / Mã cán bộ" defaultValue="23123599" icon="key-outline" />
      <Text style={styles.label}>Vai trò</Text>
      <SegmentedTabs items={['Sinh viên', 'Giảng viên', 'Admin']} active={role} onChange={setRole} />
      <SelectField label="Lớp / Khoa" value="23IT.C · CNTT" icon="business-outline" />
      <Card>
        <ToggleRow icon="mail-outline" title="Gửi email mời kích hoạt" defaultValue />
      </Card>
    </ScreenShell>
  );
};

// 70. Nhập danh sách CSV
export const A70ImportUsersScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  return (
    <ScreenShell
      title="Nhập danh sách"
      isAdmin
      footer={
        <PrimaryButton
          title="Nhập 1.190 dòng hợp lệ"
          onPress={() => {
            showToast('Đã nhập thành công 1.190 tài khoản sinh viên');
            goBack();
          }}
        />
      }
    >
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => showToast('Chọn tệp .csv hoặc .xlsx')}
        style={styles.dropzone}
      >
        <Ionicons name="cloud-upload-outline" size={26} color={COLORS.primary} />
        <Text style={styles.dropzoneText}>Chọn tệp .csv hoặc .xlsx</Text>
      </TouchableOpacity>

      <Card>
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.rowTitle}>sinhvien_K23.csv</Text>
            <Text style={styles.sub}>1.240 dòng · 86 KB</Text>
          </View>
          <PillBadge label="Đã tải" tone="blue" />
        </View>
      </Card>

      <Card>
        <Text style={[styles.rowTitle, { marginBottom: 12 }]}>Kiểm tra dữ liệu</Text>
        <View style={{ gap: 10 }}>
          <View>
            <View style={styles.rowBetween}>
              <Text style={styles.sub}>Hợp lệ</Text>
              <Text style={{ fontSize: 12.5, fontWeight: '700', color: COLORS.primary }}>96%</Text>
            </View>
            <ProgressBar percent={96} color={COLORS.primary} />
          </View>
          <View>
            <View style={styles.rowBetween}>
              <Text style={styles.sub}>Trùng email</Text>
              <Text style={{ fontSize: 12.5, fontWeight: '700', color: COLORS.success }}>3%</Text>
            </View>
            <ProgressBar percent={12} color={COLORS.success} />
          </View>
          <View>
            <View style={styles.rowBetween}>
              <Text style={styles.sub}>Thiếu MSSV</Text>
              <Text style={{ fontSize: 12.5, fontWeight: '700', color: COLORS.purple }}>1%</Text>
            </View>
            <ProgressBar percent={6} color={COLORS.purple} />
          </View>
        </View>
      </Card>

      <Card>
        <CheckboxRow label="Bỏ qua dòng lỗi" defaultChecked />
        <ToggleRow icon="mail-outline" title="Gửi email kích hoạt tự động" defaultValue />
      </Card>
    </ScreenShell>
  );
};

// 71. Phân quyền & vai trò
export const A71RolesPermissionsScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  const [role, setRole] = useState('Sinh viên');
  return (
    <ScreenShell
      title="Phân quyền & vai trò"
      isAdmin
      footer={
        <PrimaryButton
          title="Lưu phân quyền"
          icon="checkmark"
          onPress={() => {
            showToast(`Đã lưu phân quyền cho ${role}`);
            goBack();
          }}
        />
      }
    >
      <SegmentedTabs items={['Sinh viên', 'Giảng viên', 'Admin']} active={role} onChange={setRole} />
      <Card>
        <ToggleRow icon="calendar-outline" title="Xem lịch học & lịch thi" defaultValue />
        <ToggleRow icon="people-outline" iconColor={COLORS.warning} title="Tạo & tham gia nhóm" defaultValue />
        <ToggleRow icon="cloud-upload-outline" iconColor={COLORS.success} title="Tải tài liệu lên" defaultValue />
        <ToggleRow icon="trash-outline" iconColor={COLORS.danger} title="Xóa tài liệu của người khác" defaultValue={false} />
        <ToggleRow icon="bar-chart-outline" iconColor={COLORS.purple} title="Xem báo cáo thống kê" defaultValue={false} />
      </Card>
    </ScreenShell>
  );
};

// 72. Modal Khóa tài khoản
export const A72LockUserModalScreen: React.FC = () => {
  const { goBack, navigate, showToast } = useNav();
  return (
    <ConfirmModalOverlay
      backdrop={<A68UserDetailScreen />}
      icon="lock-closed-outline"
      title="Khóa tài khoản?"
      message="Phạm Minh Tuấn sẽ không đăng nhập được cho tới khi được mở khóa."
      confirmLabel="Khóa"
      onCancel={goBack}
      onConfirm={() => {
        showToast('Đã khóa tài khoản Phạm Minh Tuấn');
        navigate('a67_users_list');
      }}
    />
  );
};

// 73. Lọc người dùng
export const A73FilterUsersScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  const [status, setStatus] = useState('Tất cả');
  return (
    <ScreenShell
      title="Lọc người dùng"
      isAdmin
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <SecondaryButton
            title="Đặt lại"
            style={{ flex: 1 }}
            onPress={() => showToast('Đã đặt lại bộ lọc')}
          />
          <PrimaryButton
            title="Áp dụng"
            style={{ flex: 1 }}
            onPress={() => {
              showToast('Đã áp dụng bộ lọc');
              goBack();
            }}
          />
        </View>
      }
    >
      <SectionHeader title="Vai trò" />
      <Card>
        <CheckboxRow label="Sinh viên" defaultChecked />
        <CheckboxRow label="Giảng viên" defaultChecked={false} />
        <CheckboxRow label="Admin" defaultChecked={false} />
      </Card>
      <SectionHeader title="Trạng thái" />
      <SegmentedTabs items={['Tất cả', 'Hoạt động', 'Đã khóa']} active={status} onChange={setStatus} />
      <SelectField label="Khoa" value="Tất cả khoa" icon="business-outline" />
      <SelectField label="Khóa" value="K23" icon="ribbon-outline" />
    </ScreenShell>
  );
};

const styles = StyleSheet.create({
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: {
    borderRadius: RADII.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.md,
    ...SHADOWS.hero,
  },
  heroName: { fontSize: 18, fontWeight: '800', color: '#FFFFFF', marginTop: 10 },
  heroSub: { fontSize: 12.5, color: 'rgba(255,255,255,0.86)', marginTop: 2 },
  label: { fontSize: 12.5, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 6 },
  dropzone: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.primary,
    borderRadius: RADII.md,
    backgroundColor: COLORS.primarySoft,
    paddingVertical: 22,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  dropzoneText: { fontSize: 13.5, fontWeight: '600', color: COLORS.primary, marginTop: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  sub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
});
