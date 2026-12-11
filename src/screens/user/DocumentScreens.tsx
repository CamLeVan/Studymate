import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  AvatarCircle,
  Card,
  CheckboxRow,
  InputField,
  ListRow,
  PillBadge,
  PrimaryButton,
  ProgressBar,
  ScreenShell,
  SecondaryButton,
  SectionHeader,
  SegmentedTabs,
  SelectField,
} from '../../components/ui';
import { useNav } from '../../navigation/NavigationContext';
import { COLORS, RADII, SPACING } from '../../theme/tokens';

// 44. Slide bài giảng
export const U44LectureSlidesScreen: React.FC = () => {
  const { navigate } = useNav();
  const slides = [
    { name: 'Bài 1 – Giới thiệu UX.pdf', meta: '2.1 MB · 05/10', badge: 'PDF' as const },
    { name: 'Bài 2 – Persona.pptx', meta: '3.4 MB · 06/10', badge: 'PPT' as const },
    { name: 'Bài 3 – Sitemap.pdf', meta: '1.2 MB · 08/10', badge: 'PDF' as const },
    { name: 'Bài 4 – Wireframe.pdf', meta: '2.8 MB · 10/10', badge: 'PDF' as const },
  ];

  return (
    <ScreenShell
      title="Slide bài giảng"
      userTab="docs"
      footer={
        <PrimaryButton
          title="+ Tải tệp lên"
          onPress={() => navigate('u45_upload_file')}
        />
      }
    >
      <InputField placeholder="Tìm trong thư mục..." icon="search-outline" />
      <Card>
        {slides.map((s) => (
          <ListRow
            key={s.name}
            icon={s.badge === 'PPT' ? 'easel-outline' : 'document-text-outline'}
            title={s.name}
            subtitle={s.meta}
            badge={{ label: s.badge, tone: 'blue' }}
            onPress={() => navigate('u14_file_preview')}
          />
        ))}
      </Card>
    </ScreenShell>
  );
};

// 45. Tải tệp lên
export const U45UploadFileScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  return (
    <ScreenShell
      title="Tải tệp lên"
      footer={
        <PrimaryButton
          title="Tải lên"
          icon="cloud-upload-outline"
          onPress={() => {
            showToast('Đã tải tệp lên thành công');
            goBack();
          }}
        />
      }
    >
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => showToast('Chọn tệp từ thiết bị')}
        style={styles.dropzone}
      >
        <Ionicons name="cloud-upload-outline" size={28} color={COLORS.primary} />
        <Text style={styles.dropzoneText}>Chọn tệp từ thiết bị</Text>
      </TouchableOpacity>

      <SelectField label="Thư mục đích" value="Thiết kế UX/UI › Bài tập" icon="folder-outline" />
      <SelectField label="Gắn với việc (không bắt buộc)" value="Dựng Prototype Low-fi" icon="checkbox-outline" />

      <Card>
        <Text style={styles.rowTitle}>Đang tải · Prototype_v2.fig</Text>
        <View style={[styles.rowBetween, { marginVertical: 8 }]}>
          <Text style={styles.sub}>Tiến trình</Text>
          <Text style={{ fontSize: 13, fontWeight: '700', color: COLORS.primary }}>72%</Text>
        </View>
        <ProgressBar percent={72} />
      </Card>

      <Card style={{ paddingVertical: 8 }}>
        <CheckboxRow label="Chia sẻ cho cả nhóm" defaultChecked />
      </Card>
    </ScreenShell>
  );
};

// 46. Tài liệu đã lưu
export const U46SavedDocsScreen: React.FC = () => {
  const { navigate } = useNav();
  const [tab, setTab] = useState('Tất cả');
  return (
    <ScreenShell title="Tài liệu đã lưu" userTab="profile">
      <InputField placeholder="Tìm trong tài liệu đã lưu..." icon="search-outline" />
      <SegmentedTabs items={['Tất cả', 'PDF', 'Slide']} active={tab} onChange={setTab} />
      <Card>
        <ListRow
          icon="document-text-outline"
          title="Đề cương UX/UI.pdf"
          subtitle="Đã lưu 10/10 · 3 tệp"
          badge={{ label: 'PDF', tone: 'blue' }}
          onPress={() => navigate('u14_file_preview')}
        />
        <ListRow
          icon="document-text-outline"
          title="Bài 5 – Prototype.pdf"
          subtitle="Đã lưu 09/10 · 2.5 MB"
          badge={{ label: 'PDF', tone: 'blue' }}
          onPress={() => navigate('u14_file_preview')}
        />
        <ListRow
          icon="easel-outline"
          title="Slide SQL tuần 5.pptx"
          subtitle="Đã lưu 07/10 · 4.0 MB"
          badge={{ label: 'PPT', tone: 'blue' }}
          onPress={() => navigate('u14_file_preview')}
        />
        <ListRow
          icon="document-text-outline"
          title="Tài liệu React cơ bản.pdf"
          subtitle="Đã lưu 02/10 · 1.1 MB"
          badge={{ label: 'PDF', tone: 'blue' }}
          onPress={() => navigate('u14_file_preview')}
        />
      </Card>
    </ScreenShell>
  );
};

// 47. Kết quả tìm kiếm
export const U47SearchResultsScreen: React.FC = () => {
  const { navigate } = useNav();
  const [tab, setTab] = useState('Tất cả');
  return (
    <ScreenShell title="Kết quả tìm kiếm">
      <InputField defaultValue="prototype" icon="search-outline" />
      <SegmentedTabs items={['Tất cả', 'Tài liệu', 'Việc', 'Nhóm']} active={tab} onChange={setTab} />
      <Text style={{ fontSize: 12, color: COLORS.textMuted, marginBottom: 10 }}>
        4 kết quả cho "prototype"
      </Text>
      <Card>
        <ListRow
          icon="document-text-outline"
          title="Bài 5 – Prototype.pdf"
          subtitle="Tài liệu · Thiết kế UX/UI"
          badge={{ label: 'PDF', tone: 'blue' }}
          onPress={() => navigate('u14_file_preview')}
        />
        <ListRow
          icon="checkbox-outline"
          title="Dựng Prototype Low-fi"
          subtitle="Việc · Đồ án UX/UI"
          badge={{ label: 'Đang làm', tone: 'blue' }}
          onPress={() => navigate('u07_task_detail')}
        />
        <ListRow
          icon="color-palette-outline"
          title="Prototype_v2.fig"
          subtitle="Tệp đính kèm · 4.2 MB"
          badge={{ label: 'FIG', tone: 'purple' }}
          onPress={() => navigate('u49_share_doc')}
        />
        <ListRow
          icon="people-outline"
          title="Đồ án UX/UI · SM-892"
          subtitle="Nhóm · 5 thành viên"
          badge={{ label: 'Nhóm', tone: 'teal' }}
          onPress={() => navigate('u05_group_board')}
        />
      </Card>
    </ScreenShell>
  );
};

// 48. Tìm kiếm
export const U48SearchHomeScreen: React.FC = () => {
  const { navigate } = useNav();
  return (
    <ScreenShell title="Tìm kiếm" userTab="home">
      <InputField placeholder="Tìm môn học, việc, tài liệu..." icon="search-outline" />
      <SectionHeader title="Tìm gần đây" />
      <Card>
        <ListRow
          icon="time-outline"
          title="prototype"
          onPress={() => navigate('u47_search_results')}
        />
        <ListRow
          icon="time-outline"
          iconColor={COLORS.warning}
          title="đề cương CSDL"
          onPress={() => navigate('u47_search_results')}
        />
        <ListRow
          icon="time-outline"
          iconColor={COLORS.success}
          title="lịch thi giữa kỳ"
          onPress={() => navigate('u28_exams')}
        />
      </Card>

      <SectionHeader title="Gợi ý" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <TouchableOpacity onPress={() => navigate('u12_deadlines')}>
          <PillBadge label="Deadline gấp" tone="amber" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigate('u04_schedule_week')}>
          <PillBadge label="Lịch hôm nay" tone="blue" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigate('u10_groups_list')}>
          <PillBadge label="Nhóm của tôi" tone="blue" />
        </TouchableOpacity>
      </View>
    </ScreenShell>
  );
};

// 49. Chia sẻ tài liệu
export const U49ShareDocScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  const [perm, setPerm] = useState('Được nhận xét');
  return (
    <ScreenShell
      title="Chia sẻ tài liệu"
      footer={
        <View style={{ gap: 10 }}>
          <PrimaryButton
            title="Chia sẻ"
            onPress={() => {
              showToast('Đã chia sẻ tài liệu tới nhóm SM-892');
              goBack();
            }}
          />
          <SecondaryButton
            title="Sao chép liên kết"
            icon="link-outline"
            onPress={() => showToast('Đã sao chép liên kết chia sẻ')}
          />
        </View>
      }
    >
      <Card>
        <View style={styles.rowBetween}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Ionicons name="document-text-outline" size={22} color={COLORS.primary} />
            <View>
              <Text style={styles.rowTitle}>Slide đề cương.pdf</Text>
              <Text style={styles.sub}>1.8 MB · Thiết kế UX/UI</Text>
            </View>
          </View>
          <PillBadge label="PDF" tone="blue" />
        </View>
      </Card>

      <InputField label="Chia sẻ tới" defaultValue="Đồ án UX/UI · SM-892" icon="people-outline" />

      <SectionHeader title="Quyền truy cập" />
      <SegmentedTabs items={['Chỉ xem', 'Được nhận xét', 'Chỉnh sửa']} active={perm} onChange={setPerm} />

      <Card>
        <View style={styles.rowBetween}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <AvatarCircle initials="CN" size={34} color="#7A5AF8" />
            <View>
              <Text style={styles.rowTitle}>Cả nhóm</Text>
              <Text style={styles.sub}>5 thành viên</Text>
            </View>
          </View>
          <PillBadge label="Xem" tone="blue" />
        </View>
      </Card>

      <InputField
        label="Lời nhắn"
        multiline
        defaultValue="Mọi người xem trước buổi họp nhé"
      />
    </ScreenShell>
  );
};

const styles = StyleSheet.create({
  dropzone: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.primary,
    borderRadius: RADII.md,
    backgroundColor: COLORS.primarySoft,
    paddingVertical: 24,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  dropzoneText: { fontSize: 13.5, fontWeight: '600', color: COLORS.primary, marginTop: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  sub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
});
