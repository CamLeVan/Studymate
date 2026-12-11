import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Card,
  CheckboxRow,
  ConfirmModalOverlay,
  DangerOutlineButton,
  InputField,
  PillBadge,
  PrimaryButton,
  ScreenShell,
  SecondaryButton,
  SectionHeader,
  SegmentedTabs,
  SelectField,
} from '../../components/ui';
import { useNav } from '../../navigation/NavigationContext';
import { COLORS, RADII, SPACING } from '../../theme/tokens';
import { U07TaskDetailScreen } from './CoreScreens';

// 38. Chỉnh sửa việc
export const U38EditTaskScreen: React.FC = () => {
  const { navigate, showToast, goBack } = useNav();
  const [status, setStatus] = useState('Đang làm');
  return (
    <ScreenShell
      title="Chỉnh sửa việc"
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <DangerOutlineButton
            title="Xóa việc"
            style={{ flex: 1 }}
            onPress={() => navigate('u41_delete_task_modal')}
          />
          <PrimaryButton
            title="Lưu"
            icon="checkmark"
            style={{ flex: 1 }}
            onPress={() => {
              showToast('Đã lưu thay đổi công việc');
              goBack();
            }}
          />
        </View>
      }
    >
      <InputField label="Tên việc" defaultValue="Dựng Prototype Low-fi" icon="create-outline" />
      <SelectField label="Môn học" value="Thiết kế UX/UI (IT2040)" icon="book-outline" />
      <InputField label="Hạn chót" defaultValue="15/10/2026" icon="calendar-outline" />
      <Text style={styles.label}>Trạng thái</Text>
      <SegmentedTabs items={['Cần làm', 'Đang làm', 'Đã xong']} active={status} onChange={setStatus} />
      <InputField label="Người phụ trách" defaultValue="Nguyễn Văn Quốc Triệu" icon="person-outline" />
      <InputField
        label="Ghi chú"
        multiline
        defaultValue="Nối luồng tương tác 5 màn hình chính"
      />
    </ScreenShell>
  );
};

// 39. Bình luận
export const U39TaskCommentsScreen: React.FC = () => {
  const { taskComments, addTaskComment } = useNav();
  const [draft, setDraft] = useState('');
  return (
    <ScreenShell
      title={`Bình luận (${taskComments.length})`}
      footer={
        <View style={styles.commentBar}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Viết bình luận..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.commentInput}
          />
          <TouchableOpacity
            onPress={() => {
              addTaskComment(draft);
              setDraft('');
            }}
            style={styles.sendBtn}
          >
            <Ionicons name="send" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      }
    >
      {taskComments.map((c) => (
        <Card key={c.id}>
          <View style={styles.rowBetween}>
            <Text style={styles.rowTitle}>{c.author}</Text>
            <PillBadge label={c.time} tone="blue" />
          </View>
          <Text style={styles.commentBody}>{c.text}</Text>
        </Card>
      ))}
    </ScreenShell>
  );
};

// 40. Nộp bản nháp
export const U40SubmitDraftScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  return (
    <ScreenShell
      title="Nộp bản nháp"
      footer={
        <PrimaryButton
          title="Nộp bản nháp"
          icon="checkmark"
          onPress={() => {
            showToast('Đã nộp bản nháp thành công');
            goBack();
          }}
        />
      }
    >
      <Text style={styles.h1}>Dựng Prototype Low-fi</Text>
      <Text style={styles.sub}>Hạn nộp 15/10/2026 · Còn 23 giờ</Text>

      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => showToast('Chọn tệp từ thiết bị')}
        style={styles.dropzone}
      >
        <Ionicons name="cloud-upload-outline" size={28} color={COLORS.primary} />
        <Text style={styles.dropzoneText}>Chọn tệp hoặc kéo thả vào đây</Text>
      </TouchableOpacity>

      <Card>
        <View style={styles.rowBetween}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Ionicons name="document-attach-outline" size={20} color={COLORS.primary} />
            <View>
              <Text style={styles.rowTitle}>Prototype_v2.fig</Text>
              <Text style={styles.sub}>4.2 MB · Đã tải lên 100%</Text>
            </View>
          </View>
          <PillBadge label="Xong" tone="green" />
        </View>
      </Card>

      <InputField
        label="Ghi chú cho nhóm"
        defaultValue="Bản nháp đã nối đủ luồng chính"
        icon="chatbubble-ellipses-outline"
      />

      <Card style={{ paddingVertical: 8 }}>
        <CheckboxRow label="Thông báo cho trưởng nhóm duyệt" defaultChecked />
      </Card>
    </ScreenShell>
  );
};

// 41. Modal xác nhận xóa công việc
export const U41DeleteTaskModalScreen: React.FC = () => {
  const { goBack, navigate, showToast } = useNav();
  return (
    <ConfirmModalOverlay
      backdrop={<U07TaskDetailScreen />}
      icon="trash-outline"
      title="Xóa công việc?"
      message="Việc Dựng Prototype Low-fi và 2 việc con sẽ bị xóa vĩnh viễn, không thể khôi phục."
      confirmLabel="Xóa"
      onCancel={goBack}
      onConfirm={() => {
        showToast('Đã xóa công việc');
        navigate('u05_group_board');
      }}
    />
  );
};

// 42. Bộ lọc
export const U42TaskFilterScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  const [deadline, setDeadline] = useState('Tuần này');
  return (
    <ScreenShell
      title="Bộ lọc"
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
      <SectionHeader title="Trạng thái" />
      <Card>
        <CheckboxRow label="Cần làm" defaultChecked />
        <CheckboxRow label="Đang làm" defaultChecked />
        <CheckboxRow label="Đã xong" defaultChecked={false} />
      </Card>

      <SectionHeader title="Người phụ trách" />
      <Card>
        <CheckboxRow label="Chỉ việc của tôi" defaultChecked />
        <CheckboxRow label="Tất cả thành viên" defaultChecked={false} />
      </Card>

      <SectionHeader title="Hạn chót" />
      <SegmentedTabs items={['Hôm nay', 'Tuần này', 'Tất cả']} active={deadline} onChange={setDeadline} />
    </ScreenShell>
  );
};

// 43. Việc của tôi
export const U43MyTasksScreen: React.FC = () => {
  const { navigate } = useNav();
  const [tab, setTab] = useState('Cần làm');
  return (
    <ScreenShell
      title="Việc của tôi"
      userTab="groups"
      footer={
        <SecondaryButton
          title="+ Thêm việc cá nhân"
          onPress={() => navigate('u06_add_task')}
        />
      }
    >
      <SegmentedTabs items={['Cần làm', 'Đang làm', 'Đã xong']} active={tab} onChange={setTab} />

      {[
        { title: 'Dựng wireframe Home', meta: 'Đồ án UX/UI · Hạn 14/10', badge: 'Còn 23 giờ', tone: 'amber' as const },
        { title: 'Thực hành SQL Tuần 5', meta: 'Môn CSDL · Hạn 16/10', badge: 'Còn 2 ngày', tone: 'amber' as const },
        { title: 'Slide báo cáo Web', meta: 'Đồ án Web · Hạn 28/10', badge: 'Còn 2 tuần', tone: 'blue' as const },
      ].map((t) => (
        <Card key={t.title} tone="amber" onPress={() => navigate('u07_task_detail')}>
          <View style={styles.rowBetween}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
              <Ionicons name="calendar-outline" size={20} color={COLORS.warning} />
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{t.title}</Text>
                <Text style={styles.sub}>{t.meta}</Text>
              </View>
            </View>
            <PillBadge label={t.badge} tone={t.tone} />
          </View>
        </Card>
      ))}
    </ScreenShell>
  );
};

const styles = StyleSheet.create({
  label: { fontSize: 12.5, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 6 },
  h1: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  sub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  commentBody: { fontSize: 13.5, color: COLORS.textSecondary, marginTop: 6 },
  commentBar: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  commentInput: {
    flex: 1,
    height: 44,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 16,
    fontSize: 14,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropzone: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.primary,
    borderRadius: RADII.md,
    backgroundColor: COLORS.primarySoft,
    paddingVertical: 24,
    alignItems: 'center',
    marginVertical: SPACING.md,
  },
  dropzoneText: { fontSize: 13.5, fontWeight: '600', color: COLORS.primary, marginTop: 8 },
});
