import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  Card,
  ConfirmModalOverlay,
  DangerOutlineButton,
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
  ToggleRow,
} from '../../components/ui';
import { useNav } from '../../navigation/NavigationContext';
import { COLORS, SPACING } from '../../theme/tokens';

// 81. Quản lý lịch thi
export const A81AdminExamsScreen: React.FC = () => {
  const { showToast } = useNav();
  const [tab, setTab] = useState('Sắp tới');
  return (
    <ScreenShell
      title="Quản lý lịch thi"
      isAdmin
      adminTab="academic"
      footer={
        <PrimaryButton
          title="+ Tạo lịch thi"
          onPress={() => showToast('Mở form tạo lịch thi mới')}
        />
      }
    >
      <SegmentedTabs items={['Sắp tới', 'Đã thi']} active={tab} onChange={setTab} />
      <Card>
        <ListRow
          icon="server-outline"
          title="Cơ sở dữ liệu · Giữa kỳ"
          subtitle="20/10 · 09:15 · B201 · 3 lớp"
          badge={{ label: 'Đã công bố', tone: 'blue' }}
          onPress={() => showToast('Xem chi tiết lịch thi CSDL')}
        />
        <ListRow
          icon="globe-outline"
          title="Mạng máy tính · Cuối kỳ"
          subtitle="02/11 · 13:30 · A105 · 3 lớp"
          badge={{ label: 'Bản nháp', tone: 'amber' }}
          onPress={() => showToast('Chỉnh sửa bản nháp lịch thi')}
        />
        <ListRow
          icon="hardware-chip-outline"
          iconColor={COLORS.warning}
          title="Kiến trúc MT · Báo cáo"
          subtitle="Hạn nộp 05/11 · 2 lớp"
          badge={{ label: 'Bản nháp', tone: 'amber' }}
          onPress={() => showToast('Chỉnh sửa bản nháp lịch nộp')}
        />
      </Card>
    </ScreenShell>
  );
};

// 82. Quản lý nhóm
export const A82AdminGroupsScreen: React.FC = () => {
  const { navigate } = useNav();
  const [tab, setTab] = useState('Tất cả');
  return (
    <ScreenShell title="Quản lý nhóm" isAdmin adminTab="academic">
      <InputField placeholder="Tìm nhóm, mã nhóm..." icon="search-outline" />
      <SegmentedTabs items={['Tất cả', 'Hoạt động', 'Quá hạn']} active={tab} onChange={setTab} />

      {[
        { title: 'Đồ án UX/UI · SM-892', sub: '5 thành viên · Tiến độ 65%', badge: 'Còn 3 ngày', tone: 'amber' as const },
        { title: 'Đồ án Lập trình Web', sub: '4 thành viên · Tiến độ 30%', badge: 'Còn 2 tuần', tone: 'amber' as const },
        { title: 'Nhóm CSDL · SM-901', sub: '5 thành viên · Tiến độ 10%', badge: 'Quá hạn', tone: 'red' as const },
        { title: 'Nhóm Mạng MT · SM-877', sub: '4 thành viên · Tiến độ 90%', badge: 'Còn 5 ngày', tone: 'amber' as const },
      ].map((g) => (
        <Card
          key={g.title}
          tone={g.tone === 'red' ? 'red' : 'amber'}
          onPress={() => navigate('a83_admin_group_detail')}
        >
          <View style={styles.rowBetween}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={styles.rowTitle}>{g.title}</Text>
              <Text style={styles.sub}>{g.sub}</Text>
            </View>
            <PillBadge label={g.badge} tone={g.tone} />
          </View>
        </Card>
      ))}
    </ScreenShell>
  );
};

// 83. Chi tiết nhóm Admin
export const A83AdminGroupDetailScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  return (
    <ScreenShell
      title="Đồ án UX/UI · SM-892"
      isAdmin
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <DangerOutlineButton
            title="Giải tán nhóm"
            style={{ flex: 1 }}
            onPress={() => navigate('a84_dissolve_group_modal')}
          />
          <PrimaryButton
            title="Nhắn trưởng nhóm"
            style={{ flex: 1 }}
            onPress={() => showToast('Đã gửi thông báo tới trưởng nhóm Quốc Triệu')}
          />
        </View>
      }
    >
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: SPACING.md }}>
        <StatTile value="5" label="Thành viên" tone="blue" />
        <StatTile value="65%" label="Tiến độ" tone="blue" />
        <StatTile value="0" label="Việc quá hạn" tone="amber" />
      </View>

      <KeyValueTable
        rows={[
          { label: 'Môn học', value: 'Thiết kế UX/UI' },
          { label: 'Trưởng nhóm', value: 'Nguyễn Văn Quốc Triệu' },
          { label: 'Hạn chính', value: '15/10/2026' },
        ]}
      />

      <SectionHeader title="Thành viên" />
      <Card>
        <ListRow
          icon="person-outline"
          title="Nguyễn Văn Quốc Triệu"
          subtitle="Trưởng nhóm"
          badge={{ label: '2 việc', tone: 'blue' }}
        />
        <ListRow
          icon="person-outline"
          iconColor={COLORS.teal}
          title="Lê Văn Cầm"
          subtitle="Thành viên"
          badge={{ label: '1 việc', tone: 'blue' }}
        />
      </Card>
    </ScreenShell>
  );
};

// 84. Modal Giải tán nhóm
export const A84DissolveGroupModalScreen: React.FC = () => {
  const { goBack, navigate, showToast } = useNav();
  return (
    <ConfirmModalOverlay
      backdrop={<A83AdminGroupDetailScreen />}
      icon="warning-outline"
      title="Giải tán nhóm?"
      message="Toàn bộ bảng việc và tệp đính kèm của nhóm sẽ bị lưu trữ. 5 thành viên sẽ nhận thông báo."
      confirmLabel="Giải tán"
      onCancel={goBack}
      onConfirm={() => {
        showToast('Đã giải tán nhóm SM-892');
        navigate('a82_admin_groups');
      }}
    />
  );
};

// 85. Quản lý tài liệu
export const A85AdminDocsScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  const [tab, setTab] = useState('Tất cả');
  return (
    <ScreenShell
      title="Quản lý tài liệu"
      isAdmin
      adminTab="academic"
      footer={
        <View style={{ gap: 10 }}>
          <PrimaryButton
            title="+ Tạo thư mục môn"
            onPress={() => showToast('Đã tạo thư mục môn học mới')}
          />
          <SecondaryButton
            title="Kiểm duyệt tài liệu (14)"
            onPress={() => navigate('a86_moderate_docs')}
          />
        </View>
      }
    >
      <InputField placeholder="Tìm tài liệu, thư mục..." icon="search-outline" />
      <SegmentedTabs items={['Tất cả', 'Môn học', 'Nhóm']} active={tab} onChange={setTab} />
      <Card>
        <ListRow
          icon="folder-outline"
          title="Slide bài giảng · UX/UI"
          subtitle="12 tệp · 24 MB"
          badge={{ label: 'Công khai', tone: 'blue' }}
          onPress={() => navigate('a86_moderate_docs')}
        />
        <ListRow
          icon="folder-outline"
          title="Đề cương · UX/UI"
          subtitle="3 tệp · 6 MB"
          badge={{ label: 'Công khai', tone: 'blue' }}
          onPress={() => navigate('a86_moderate_docs')}
        />
        <ListRow
          icon="folder-outline"
          iconColor={COLORS.teal}
          title="Bài tập · CSDL"
          subtitle="8 tệp · 18 MB"
          badge={{ label: 'Nội bộ', tone: 'gray' }}
          onPress={() => navigate('a87_storage')}
        />
      </Card>
    </ScreenShell>
  );
};

// 86. Kiểm duyệt tài liệu
export const A86ModerateDocsScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  const [tab, setTab] = useState('Chờ duyệt (14)');
  return (
    <ScreenShell
      title="Kiểm duyệt tài liệu"
      isAdmin
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <DangerOutlineButton
            title="Từ chối"
            style={{ flex: 1 }}
            onPress={() => {
              showToast('Đã từ chối tài liệu');
              goBack();
            }}
          />
          <PrimaryButton
            title="Duyệt"
            icon="checkmark"
            style={{ flex: 1 }}
            onPress={() => {
              showToast('Đã duyệt tài liệu');
              goBack();
            }}
          />
        </View>
      }
    >
      <SegmentedTabs items={['Chờ duyệt (14)', 'Đã duyệt']} active={tab} onChange={setTab} />
      <Card>
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.rowTitle}>Bai-tap-SQL-tuan5.pdf</Text>
            <Text style={styles.sub}>Tải lên bởi Lê Văn Cầm · 1.2 MB</Text>
          </View>
          <PillBadge label="PDF" tone="blue" />
        </View>
      </Card>
      <IllustrationCard icon="document-text-outline" title="Xem trước tệp · Trang 1/6" />
      <InputField label="Lý do từ chối (nếu có)" placeholder="Nhập lý do..." icon="create-outline" />
    </ScreenShell>
  );
};

// 87. Dung lượng lưu trữ
export const A87StorageScreen: React.FC = () => {
  const { showToast } = useNav();
  return (
    <ScreenShell
      title="Dung lượng lưu trữ"
      isAdmin
      footer={
        <PrimaryButton
          title="Nâng cấp dung lượng"
          onPress={() => showToast('Đã gửi yêu cầu nâng cấp lên 1 TB')}
        />
      }
    >
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: SPACING.md }}>
        <StatTile value="412 GB" label="Đã dùng" tone="blue" />
        <StatTile value="88 GB" label="Còn lại" tone="amber" />
      </View>

      <Card>
        <Text style={[styles.rowTitle, { marginBottom: 12 }]}>Theo loại tệp</Text>
        <View style={{ gap: 10 }}>
          {[
            { name: 'PDF', pct: 48, color: COLORS.primary },
            { name: 'Slide', pct: 27, color: COLORS.success },
            { name: 'Hình ảnh', pct: 15, color: COLORS.purple },
            { name: 'Khác', pct: 10, color: COLORS.warning },
          ].map((t) => (
            <View key={t.name}>
              <View style={[styles.rowBetween, { marginBottom: 4 }]}>
                <Text style={styles.sub}>{t.name}</Text>
                <Text style={{ fontSize: 12.5, fontWeight: '700', color: t.color }}>{t.pct}%</Text>
              </View>
              <ProgressBar percent={t.pct} color={t.color} height={6} />
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <Text style={[styles.rowTitle, { marginBottom: 12 }]}>Theo khoa</Text>
        <View style={{ gap: 10 }}>
          {[
            { name: 'CNTT', pct: 55, color: COLORS.primary },
            { name: 'Kinh tế số', pct: 25, color: COLORS.success },
            { name: 'Ngôn ngữ', pct: 20, color: COLORS.purple },
          ].map((f) => (
            <View key={f.name}>
              <View style={[styles.rowBetween, { marginBottom: 4 }]}>
                <Text style={styles.sub}>{f.name}</Text>
                <Text style={{ fontSize: 12.5, fontWeight: '700', color: f.color }}>{f.pct}%</Text>
              </View>
              <ProgressBar percent={f.pct} color={f.color} height={6} />
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <ToggleRow icon="alert-circle-outline" title="Cảnh báo khi dùng trên 90%" defaultValue />
      </Card>
    </ScreenShell>
  );
};

const styles = StyleSheet.create({
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  sub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
});
