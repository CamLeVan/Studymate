import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  Card,
  CheckboxRow,
  InputField,
  ListRow,
  MiniBarChart,
  OtpCodeInput,
  PrimaryButton,
  ProgressBar,
  ScreenShell,
  SecondaryButton,
  SectionHeader,
  SegmentedTabs,
  StatTile,
} from '../../components/ui';
import { ADMIN_PROFILE } from '../../data/mockData';
import { useNav } from '../../navigation/NavigationContext';
import { COLORS, SPACING } from '../../theme/tokens';

// 61. Đăng nhập quản trị
export const A61AdminLoginScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  return (
    <ScreenShell
      title="Đăng nhập quản trị"
      subtitle="Dành cho cán bộ Phòng Đào tạo và quản trị hệ thống"
      isAdmin
      footer={
        <PrimaryButton
          title="Đăng nhập"
          onPress={() => {
            showToast('Yêu cầu xác thực 2 lớp');
            navigate('a62_admin_2fa');
          }}
        />
      }
    >
      <InputField label="Email quản trị" defaultValue={ADMIN_PROFILE.email} icon="mail-outline" />
      <InputField label="Mật khẩu" defaultValue="12345678" icon="lock-closed-outline" secure />
      <Card style={{ paddingVertical: 8 }}>
        <CheckboxRow label="Ghi nhớ thiết bị tin cậy" defaultChecked />
      </Card>
      <TouchableOpacity onPress={() => navigate('a63_admin_forgot')} style={{ marginTop: 4 }}>
        <Text style={{ fontSize: 13, fontWeight: '600', color: COLORS.primary }}>
          Quên mật khẩu quản trị?
        </Text>
      </TouchableOpacity>
    </ScreenShell>
  );
};

// 62. Xác thực 2 lớp
export const A62Admin2FAScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  return (
    <ScreenShell
      title="Xác thực 2 lớp"
      isAdmin
      footer={
        <View style={{ gap: 10 }}>
          <PrimaryButton
            title="Xác nhận"
            icon="checkmark"
            onPress={() => {
              showToast('Đăng nhập quản trị thành công');
              navigate('a64_admin_overview');
            }}
          />
          <SecondaryButton
            title="Dùng mã dự phòng"
            onPress={() => showToast('Nhập mã dự phòng 8 ký tự')}
          />
        </View>
      }
    >
      <Text style={styles.h1}>Nhập mã xác thực</Text>
      <Text style={styles.sub}>Mở ứng dụng Authenticator và nhập mã 6 số</Text>
      <OtpCodeInput digits={['3', '8', '2', '9', '', '']} />
      <Text style={styles.sub}>Mã làm mới sau 00:18</Text>
    </ScreenShell>
  );
};

// 63. Quên mật khẩu Admin
export const A63AdminForgotScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  return (
    <ScreenShell
      title="Quên mật khẩu"
      subtitle="Yêu cầu cấp lại mật khẩu cần Super Admin phê duyệt"
      isAdmin
      footer={
        <PrimaryButton
          title="Gửi yêu cầu"
          icon="send-outline"
          onPress={() => {
            showToast('Đã gửi yêu cầu tới Super Admin');
            goBack();
          }}
        />
      }
    >
      <InputField label="Email quản trị" defaultValue={ADMIN_PROFILE.email} icon="mail-outline" />
      <InputField
        label="Lý do"
        multiline
        defaultValue="Quên mật khẩu, cần cấp lại"
        icon="create-outline"
      />
    </ScreenShell>
  );
};

// 64. Tổng quan Admin
export const A64AdminOverviewScreen: React.FC = () => {
  const { navigate } = useNav();
  return (
    <ScreenShell title="Tổng quan" showBack={false} isAdmin adminTab="overview">
      <View style={styles.gridRow}>
        <StatTile value="2.480" label="Người dùng" tone="blue" />
        <StatTile value="312" label="Nhóm học" tone="blue" />
        <StatTile value="9.8k" label="Tài liệu" tone="blue" />
      </View>
      <View style={[styles.gridRow, { marginTop: 10, marginBottom: SPACING.md }]}>
        <StatTile value="1.126" label="Hoạt động hôm nay" tone="green" />
        <StatTile value="14" label="Chờ duyệt" tone="amber" />
        <StatTile value="6" label="Phản hồi mới" tone="blue" />
      </View>

      <Card onPress={() => navigate('a65_admin_analytics')}>
        <View style={[styles.rowBetween, { marginBottom: 10 }]}>
          <Text style={styles.cardTitle}>Lượt truy cập 7 ngày</Text>
          <Text style={{ fontSize: 12.5, fontWeight: '600', color: COLORS.primary }}>Chi tiết →</Text>
        </View>
        <MiniBarChart
          bars={[
            { label: 'T2', value: 50 },
            { label: 'T3', value: 62 },
            { label: 'T4', value: 58 },
            { label: 'T5', value: 74 },
            { label: 'T6', value: 68 },
            { label: 'T7', value: 94, active: true },
            { label: 'CN', value: 45 },
          ]}
        />
      </Card>

      <SectionHeader title="Cần xử lý" />
      <Card tone="amber" onPress={() => navigate('a86_moderate_docs')}>
        <ListRow
          icon="document-text-outline"
          iconColor={COLORS.warning}
          title="Tài liệu chờ kiểm duyệt"
          subtitle="14 tệp mới tải lên"
          badge={{ label: '14', tone: 'amber' }}
          onPress={() => navigate('a86_moderate_docs')}
        />
      </Card>
      <Card tone="blue" onPress={() => navigate('a91_feedback_reports')}>
        <ListRow
          icon="chatbox-ellipses-outline"
          title="Phản hồi chưa xử lý"
          subtitle="6 phản hồi từ sinh viên"
          badge={{ label: '6', tone: 'blue' }}
          onPress={() => navigate('a91_feedback_reports')}
        />
      </Card>
    </ScreenShell>
  );
};

// 65. Báo cáo thống kê
export const A65AdminAnalyticsScreen: React.FC = () => {
  const { navigate } = useNav();
  const [range, setRange] = useState('30 ngày');
  return (
    <ScreenShell title="Báo cáo thống kê" isAdmin adminTab="overview">
      <SegmentedTabs items={['7 ngày', '30 ngày', 'Học kỳ']} active={range} onChange={setRange} />

      <View style={styles.gridRow}>
        <StatTile value="+186" label="Người dùng mới" tone="blue" />
        <StatTile value="78%" label="Tỷ lệ hoạt động" tone="green" />
      </View>

      <Card style={{ marginTop: SPACING.md }}>
        <Text style={[styles.cardTitle, { marginBottom: 10 }]}>Người dùng hoạt động theo tuần</Text>
        <MiniBarChart
          bars={[
            { label: 'T1', value: 55 },
            { label: 'T2', value: 66 },
            { label: 'T3', value: 62 },
            { label: 'T4', value: 72 },
            { label: 'T5', value: 95, active: true },
            { label: 'T6', value: 76 },
          ]}
        />
      </Card>

      <Card>
        <Text style={[styles.cardTitle, { marginBottom: 12 }]}>Tỷ lệ hoàn thành việc theo khoa</Text>
        <View style={{ gap: 12 }}>
          {[
            { name: 'CNTT', pct: 82, color: COLORS.primary },
            { name: 'Kinh tế số', pct: 74, color: COLORS.success },
            { name: 'Ngôn ngữ', pct: 68, color: COLORS.purple },
          ].map((f) => (
            <View key={f.name}>
              <View style={[styles.rowBetween, { marginBottom: 4 }]}>
                <Text style={{ fontSize: 13, fontWeight: '600', color: COLORS.text }}>{f.name}</Text>
                <Text style={{ fontSize: 13, fontWeight: '700', color: f.color }}>{f.pct}%</Text>
              </View>
              <ProgressBar percent={f.pct} color={f.color} height={7} />
            </View>
          ))}
        </View>
      </Card>

      <SecondaryButton
        title="Xuất báo cáo"
        icon="download-outline"
        onPress={() => navigate('a66_admin_export')}
      />
    </ScreenShell>
  );
};

// 66. Xuất báo cáo
export const A66AdminExportScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  const [kind, setKind] = useState('Người dùng');
  const [fmt, setFmt] = useState('Excel');
  return (
    <ScreenShell
      title="Xuất báo cáo"
      isAdmin
      footer={
        <PrimaryButton
          title="Xuất báo cáo"
          icon="download-outline"
          onPress={() => {
            showToast(`Đang xuất báo cáo ${kind} (${fmt})...`);
            goBack();
          }}
        />
      }
    >
      <SectionHeader title="Loại báo cáo" />
      <SegmentedTabs items={['Người dùng', 'Nhóm', 'Tài liệu']} active={kind} onChange={setKind} />
      <InputField label="Khoảng thời gian" defaultValue="01/09/2026 – 26/10/2026" icon="calendar-outline" />
      <SectionHeader title="Định dạng" />
      <SegmentedTabs items={['PDF', 'Excel', 'CSV']} active={fmt} onChange={setFmt} />
      <Card>
        <CheckboxRow label="Bao gồm biểu đồ" defaultChecked />
        <CheckboxRow label="Ẩn thông tin cá nhân" defaultChecked />
      </Card>
      <InputField label="Gửi tới email" defaultValue={ADMIN_PROFILE.email} icon="mail-outline" />
    </ScreenShell>
  );
};

const styles = StyleSheet.create({
  h1: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  sub: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 4 },
  gridRow: { flexDirection: 'row', gap: 10 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { fontSize: 14.5, fontWeight: '700', color: COLORS.text },
});
