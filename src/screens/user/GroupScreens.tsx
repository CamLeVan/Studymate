import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Card,
  ConfirmModalOverlay,
  DangerOutlineButton,
  IllustrationCard,
  InputField,
  ListRow,
  MiniBarChart,
  PillBadge,
  PrimaryButton,
  ProgressBar,
  ScreenShell,
  SecondaryButton,
  SectionHeader,
  SegmentedTabs,
  SelectField,
  StatTile,
  ToggleRow,
} from '../../components/ui';
import { useNav } from '../../navigation/NavigationContext';
import { COLORS, RADII, SPACING } from '../../theme/tokens';
import { U10GroupsListScreen } from './CoreScreens';

// 31. Tạo nhóm mới
export const U31CreateGroupScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  const [joinRule, setJoinRule] = useState('Cần duyệt');
  return (
    <ScreenShell
      title="Tạo nhóm mới"
      footer={
        <PrimaryButton
          title="Tạo nhóm"
          onPress={() => {
            showToast('Đã tạo nhóm mới');
            navigate('u32_invite_members');
          }}
        />
      }
    >
      <InputField label="Tên nhóm" defaultValue="Đồ án Cơ sở dữ liệu" icon="people-outline" />
      <SelectField label="Môn học" value="Cơ sở dữ liệu (IT2031)" icon="book-outline" />
      <InputField label="Hạn chính" defaultValue="30/11/2026" icon="calendar-outline" />
      <InputField
        label="Mô tả"
        multiline
        defaultValue="Thiết kế và triển khai CSDL cho hệ thống quản lý"
      />
      <Text style={styles.label}>Quyền tham gia</Text>
      <SegmentedTabs items={['Cần duyệt', 'Mở cho mọi người']} active={joinRule} onChange={setJoinRule} />
    </ScreenShell>
  );
};

// 32. Mời thành viên
export const U32InviteMembersScreen: React.FC = () => {
  const { showToast } = useNav();
  return (
    <ScreenShell
      title="Mời thành viên"
      footer={
        <PrimaryButton
          title="Gửi lời mời"
          icon="send-outline"
          onPress={() => showToast('Đã gửi lời mời qua email')}
        />
      }
    >
      <IllustrationCard icon="qr-code-outline" title="Mã QR nhóm SM-892" />

      <Card tone="amber">
        <View style={styles.rowBetween}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Ionicons name="people-outline" size={20} color={COLORS.warning} />
            <View>
              <Text style={styles.rowTitle}>Mã nhóm</Text>
              <Text style={styles.rowSub}>SM-892 · Hết hạn sau 7 ngày</Text>
            </View>
          </View>
          <TouchableOpacity onPress={() => showToast('Đã sao chép mã SM-892')}>
            <PillBadge label="Sao chép" tone="blue" />
          </TouchableOpacity>
        </View>
      </Card>

      <SecondaryButton
        title="Chia sẻ liên kết mời"
        icon="share-social-outline"
        style={{ marginBottom: SPACING.md }}
        onPress={() => showToast('Đã sao chép liên kết mời')}
      />

      <InputField label="Mời qua email" defaultValue="email@vku.udn.vn" icon="mail-outline" />
    </ScreenShell>
  );
};

// 33. Cài đặt nhóm
export const U33GroupSettingsScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  return (
    <ScreenShell
      title="Cài đặt nhóm"
      footer={
        <View style={{ gap: 10 }}>
          <PrimaryButton
            title="Lưu thay đổi"
            icon="checkmark"
            onPress={() => showToast('Đã lưu cài đặt nhóm')}
          />
          <DangerOutlineButton
            title="Rời nhóm"
            onPress={() => navigate('u37_leave_group_modal')}
          />
        </View>
      }
    >
      <InputField label="Tên nhóm" defaultValue="Đồ án UX/UI · SM-892" icon="people-outline" />
      <InputField label="Hạn chính" defaultValue="15/10/2026" icon="calendar-outline" />
      <Card>
        <ToggleRow icon="notifications-outline" title="Thông báo nhóm" defaultValue />
        <ToggleRow
          icon="person-add-outline"
          iconColor={COLORS.warning}
          title="Cho phép thành viên thêm việc"
          defaultValue={false}
        />
        <ToggleRow
          icon="alarm-outline"
          iconColor={COLORS.success}
          title="Tự động nhắc deadline"
          defaultValue
        />
      </Card>
      <Card>
        <ListRow
          icon="swap-horizontal-outline"
          iconColor={COLORS.teal}
          title="Chuyển quyền trưởng nhóm"
          onPress={() => showToast('Chọn thành viên nhận quyền trưởng nhóm')}
        />
      </Card>
    </ScreenShell>
  );
};

// 34. Hoạt động nhóm
export const U34GroupActivityScreen: React.FC = () => {
  const [tab, setTab] = useState('Tất cả');
  const activities = [
    { title: 'Quốc Triệu nộp bản nháp Prototype', time: '5 phút trước', icon: 'cloud-upload-outline' as const, tone: 'default' as const },
    { title: 'Văn Cầm hoàn thành Persona', time: '1 giờ trước', icon: 'checkmark-circle-outline' as const, tone: 'green' as const },
    { title: 'Danh Linh bình luận Sitemap', time: 'Hôm qua · 20:15', icon: 'chatbubble-outline' as const, tone: 'default' as const },
    { title: 'Hoàng Nguyên được giao Dựng wireframe Home', time: '2 ngày trước', icon: 'person-outline' as const, tone: 'default' as const },
    { title: 'Minh Nghĩa tải lên Slide đề cương.pdf', time: '3 ngày trước', icon: 'document-text-outline' as const, tone: 'default' as const },
  ];

  return (
    <ScreenShell title="Hoạt động nhóm" userTab="groups">
      <SegmentedTabs items={['Tất cả', 'Công việc', 'Tệp']} active={tab} onChange={setTab} />
      {activities.map((a) => (
        <Card key={a.title} tone={a.tone}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={styles.actIcon}>
              <Ionicons name={a.icon} size={18} color={COLORS.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{a.title}</Text>
              <Text style={styles.rowSub}>{a.time}</Text>
            </View>
          </View>
        </Card>
      ))}
    </ScreenShell>
  );
};

// 35. Chat nhóm SM-892
export const U35GroupChatScreen: React.FC = () => {
  const { chatMessages, sendChatMessage } = useNav();
  const [draft, setDraft] = useState('');

  return (
    <ScreenShell
      title="Chat nhóm · SM-892"
      footer={
        <View style={styles.chatComposer}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Nhập tin nhắn..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.chatInput}
          />
          <TouchableOpacity
            onPress={() => {
              sendChatMessage(draft);
              setDraft('');
            }}
            style={styles.chatSendBtn}
          >
            <Ionicons name="send" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      }
    >
      {chatMessages.map((msg) => (
        <View key={msg.id} style={[styles.msgWrap, msg.isMe && { alignItems: 'flex-end' }]}>
          {!msg.isMe && <Text style={styles.msgSender}>{msg.sender}</Text>}
          <View style={[styles.msgBubble, msg.isMe ? styles.msgBubbleMe : styles.msgBubbleOther]}>
            <Text style={[styles.msgText, msg.isMe && { color: '#FFFFFF' }]}>{msg.text}</Text>
          </View>
        </View>
      ))}
    </ScreenShell>
  );
};

// 36. Báo cáo tiến độ
export const U36ProgressReportScreen: React.FC = () => {
  const [tab, setTab] = useState('Tuần');
  const members = [
    { name: 'Quốc Triệu', pct: 30, color: COLORS.primary },
    { name: 'Văn Cầm', pct: 25, color: COLORS.success },
    { name: 'Danh Linh', pct: 20, color: COLORS.purple },
    { name: 'Hoàng Nguyên', pct: 15, color: COLORS.warning },
    { name: 'Minh Nghĩa', pct: 10, color: COLORS.teal },
  ];

  return (
    <ScreenShell title="Báo cáo tiến độ" userTab="groups">
      <SegmentedTabs items={['Tuần', 'Tháng']} active={tab} onChange={setTab} />
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: SPACING.md }}>
        <StatTile value="80%" label="Hoàn thành" tone="green" />
        <StatTile value="0" label="Quá hạn" tone="amber" />
        <StatTile value="4" label="Còn lại" tone="blue" />
      </View>

      <Card>
        <Text style={[styles.rowTitle, { marginBottom: 10 }]}>Việc hoàn thành theo ngày</Text>
        <MiniBarChart
          bars={[
            { label: 'T2', value: 45 },
            { label: 'T3', value: 55 },
            { label: 'T4', value: 35 },
            { label: 'T5', value: 92, active: true },
            { label: 'T6', value: 64 },
            { label: 'T7', value: 52 },
            { label: 'CN', value: 40 },
          ]}
        />
      </Card>

      <Card>
        <Text style={[styles.rowTitle, { marginBottom: 12 }]}>Đóng góp thành viên</Text>
        <View style={{ gap: 12 }}>
          {members.map((m) => (
            <View key={m.name}>
              <View style={[styles.rowBetween, { marginBottom: 4 }]}>
                <Text style={{ fontSize: 13, fontWeight: '600', color: COLORS.text }}>{m.name}</Text>
                <Text style={{ fontSize: 13, fontWeight: '700', color: m.color }}>{m.pct}%</Text>
              </View>
              <ProgressBar percent={m.pct * 2.5} color={m.color} height={6} />
            </View>
          ))}
        </View>
      </Card>
    </ScreenShell>
  );
};

// 37. Modal xác nhận rời nhóm
export const U37LeaveGroupModalScreen: React.FC = () => {
  const { goBack, navigate, showToast } = useNav();
  return (
    <ConfirmModalOverlay
      backdrop={<U10GroupsListScreen />}
      icon="warning-outline"
      title="Rời khỏi nhóm?"
      message="Bạn sẽ không còn thấy bảng việc và tài liệu của nhóm Đồ án UX/UI. Các việc đang giao sẽ chuyển cho trưởng nhóm."
      confirmLabel="Rời nhóm"
      onCancel={goBack}
      onConfirm={() => {
        showToast('Đã rời khỏi nhóm');
        navigate('u10_groups_list');
      }}
    />
  );
};

const styles = StyleSheet.create({
  label: { fontSize: 12.5, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 6 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  rowSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  actIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  msgWrap: { marginBottom: 12, alignItems: 'flex-start' },
  msgSender: { fontSize: 11.5, color: COLORS.textMuted, marginBottom: 4, marginLeft: 4 },
  msgBubble: { maxWidth: '82%', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10 },
  msgBubbleOther: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border },
  msgBubbleMe: { backgroundColor: COLORS.primary },
  msgText: { fontSize: 13.5, color: COLORS.text, lineHeight: 19 },
  chatComposer: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  chatInput: {
    flex: 1,
    height: 44,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 16,
    fontSize: 14,
    color: COLORS.text,
  },
  chatSendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
