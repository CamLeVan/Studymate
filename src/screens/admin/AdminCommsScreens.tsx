import React, { useState } from 'react';
import { Text, View } from 'react-native';
import {
  Card,
  CheckboxRow,
  IllustrationCard,
  InputField,
  KeyValueTable,
  ListRow,
  PrimaryButton,
  ScreenShell,
  SecondaryButton,
  SectionHeader,
  SegmentedTabs,
  ToggleRow,
} from '../../components/ui';
import { useNav } from '../../navigation/NavigationContext';
import { COLORS } from '../../theme/tokens';

// 88. Gửi thông báo
export const A88SendBroadcastScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  const [target, setTarget] = useState('Tất cả');
  return (
    <ScreenShell
      title="Gửi thông báo"
      showBack={false}
      isAdmin
      adminTab="comms"
      footer={
        <View style={{ gap: 10 }}>
          <PrimaryButton
            title="Gửi thông báo"
            icon="send-outline"
            onPress={() => {
              showToast(`Đã gửi thông báo tới: ${target}`);
              navigate('a89_broadcast_history');
            }}
          />
          <SecondaryButton
            title="Lịch sử thông báo"
            onPress={() => navigate('a89_broadcast_history')}
          />
        </View>
      }
    >
      <InputField
        label="Tiêu đề"
        defaultValue="Lịch thi giữa kỳ đã được cập nhật"
        icon="create-outline"
      />
      <InputField
        label="Nội dung"
        multiline
        defaultValue="Sinh viên K23 vui lòng kiểm tra lịch thi mới trong mục Lịch học."
      />
      <SectionHeader
        title="Gửi tới"
        actionLabel="Mẫu thông báo"
        onAction={() => navigate('a90_notification_templates')}
      />
      <SegmentedTabs items={['Tất cả', 'Theo khoa', 'Theo lớp']} active={target} onChange={setTarget} />
      <Card>
        <ToggleRow icon="calendar-outline" title="Hẹn giờ gửi" defaultValue={false} />
        <CheckboxRow label="Gửi kèm email" defaultChecked />
      </Card>
    </ScreenShell>
  );
};

// 89. Lịch sử thông báo
export const A89BroadcastHistoryScreen: React.FC = () => {
  const { navigate } = useNav();
  const [tab, setTab] = useState('Đã gửi');
  return (
    <ScreenShell
      title="Lịch sử thông báo"
      isAdmin
      adminTab="comms"
      footer={
        <PrimaryButton
          title="+ Soạn thông báo"
          onPress={() => navigate('a88_send_broadcast')}
        />
      }
    >
      <SegmentedTabs items={['Đã gửi', 'Hẹn giờ', 'Bản nháp']} active={tab} onChange={setTab} />
      <Card tone="amber">
        <ListRow
          icon="calendar-outline"
          iconColor={COLORS.warning}
          title="Lịch thi giữa kỳ cập nhật"
          subtitle="26/10 08:00 · 2.480 người nhận"
          badge={{ label: 'Đã gửi', tone: 'blue' }}
        />
      </Card>
      <Card>
        <ListRow
          icon="build-outline"
          title="Bảo trì hệ thống 28/10"
          subtitle="25/10 17:00 · Tất cả"
          badge={{ label: 'Đã gửi', tone: 'blue' }}
        />
      </Card>
      <Card tone="amber">
        <ListRow
          icon="notifications-outline"
          iconColor={COLORS.warning}
          title="Nhắc nộp đồ án nhóm"
          subtitle="24/10 09:00 · Khóa K23"
          badge={{ label: 'Đã gửi', tone: 'blue' }}
        />
      </Card>
    </ScreenShell>
  );
};

// 90. Mẫu thông báo
export const A90NotificationTemplatesScreen: React.FC = () => {
  const { showToast } = useNav();
  return (
    <ScreenShell
      title="Mẫu thông báo"
      isAdmin
      footer={
        <PrimaryButton
          title="+ Tạo mẫu mới"
          onPress={() => showToast('Mở trình tạo mẫu thông báo')}
        />
      }
    >
      <Card tone="amber">
        <ListRow
          icon="notifications-outline"
          iconColor={COLORS.warning}
          title="Nhắc deadline 24 giờ"
          subtitle="Việc còn ít hơn 24 giờ là hạn nộp"
          badge={{ label: 'Đang dùng', tone: 'blue' }}
          onPress={() => showToast('Đã chọn mẫu Nhắc deadline 24 giờ')}
        />
      </Card>
      <Card tone="amber">
        <ListRow
          icon="calendar-outline"
          iconColor={COLORS.warning}
          title="Lịch thi mới"
          subtitle="Lịch thi mới đã được công bố"
          badge={{ label: 'Đang dùng', tone: 'blue' }}
          onPress={() => showToast('Đã chọn mẫu Lịch thi mới')}
        />
      </Card>
      <Card>
        <ListRow
          icon="sparkles-outline"
          title="Chào mừng sinh viên mới"
          subtitle="Chào mừng bạn đến với StudyMate"
          badge={{ label: 'Đang dùng', tone: 'blue' }}
          onPress={() => showToast('Đã chọn mẫu Chào mừng')}
        />
      </Card>
      <Card>
        <ListRow
          icon="construct-outline"
          title="Bảo trì hệ thống"
          subtitle="Hệ thống bảo trì từ 22:00 đến 24:00"
          badge={{ label: 'Nháp', tone: 'gray' }}
          onPress={() => showToast('Chỉnh sửa mẫu Bảo trì hệ thống')}
        />
      </Card>
    </ScreenShell>
  );
};

// 91. Phản hồi & báo cáo
export const A91FeedbackReportsScreen: React.FC = () => {
  const { navigate } = useNav();
  const [tab, setTab] = useState('Mới');
  return (
    <ScreenShell title="Phản hồi & báo cáo" isAdmin adminTab="comms">
      <SegmentedTabs items={['Mới', 'Đang xử lý', 'Đã xong']} active={tab} onChange={setTab} />

      <Card tone="red" onPress={() => navigate('a92_feedback_detail')}>
        <ListRow
          icon="sync-outline"
          iconColor={COLORS.danger}
          title="Không đồng bộ được TKB"
          subtitle="Lê Văn Cầm · 25/10 · Báo lỗi"
          badge={{ label: 'Mới', tone: 'blue' }}
          onPress={() => navigate('a92_feedback_detail')}
        />
      </Card>
      <Card onPress={() => navigate('a92_feedback_detail')}>
        <ListRow
          icon="calendar-outline"
          title="Muốn xem lịch theo tháng"
          subtitle="Nguyễn Văn A · 24/10 · Góp ý"
          badge={{ label: 'Mới', tone: 'blue' }}
          onPress={() => navigate('a92_feedback_detail')}
        />
      </Card>
      <Card tone="red" onPress={() => navigate('a92_feedback_detail')}>
        <ListRow
          icon="document-text-outline"
          iconColor={COLORS.danger}
          title="Tài liệu vi phạm bản quyền"
          subtitle="Báo cáo · 23/10 · Kiểm duyệt"
          badge={{ label: 'Khẩn', tone: 'red' }}
          onPress={() => navigate('a92_feedback_detail')}
        />
      </Card>
      <Card tone="red" onPress={() => navigate('a92_feedback_detail')}>
        <ListRow
          icon="key-outline"
          iconColor={COLORS.danger}
          title="Không nhận được mã OTP"
          subtitle="Danh Linh · 22/10 · Báo lỗi"
          badge={{ label: 'Mới', tone: 'blue' }}
          onPress={() => navigate('a92_feedback_detail')}
        />
      </Card>
    </ScreenShell>
  );
};

// 92. Chi tiết phản hồi
export const A92FeedbackDetailScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  return (
    <ScreenShell
      title="Chi tiết phản hồi"
      isAdmin
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <SecondaryButton
            title="Đóng phản hồi"
            style={{ flex: 1 }}
            onPress={() => {
              showToast('Đã đóng phản hồi');
              goBack();
            }}
          />
          <PrimaryButton
            title="Gửi trả lời"
            icon="send-outline"
            style={{ flex: 1 }}
            onPress={() => {
              showToast('Đã gửi phản hồi tới Lê Văn Cầm');
              goBack();
            }}
          />
        </View>
      }
    >
      <Text style={{ fontSize: 17, fontWeight: '800', color: COLORS.text }}>
        Không đồng bộ được thời khóa biểu
      </Text>
      <Text style={{ fontSize: 12.5, color: COLORS.textMuted, marginTop: 2, marginBottom: 12 }}>
        Lê Văn Cầm · 25/10/2026 · Báo lỗi
      </Text>

      <IllustrationCard icon="image-outline" title="Ảnh chụp màn hình đính kèm" />

      <KeyValueTable
        rows={[
          { label: 'Phiên bản ứng dụng', value: 'v1.0.3' },
          { label: 'Thiết bị', value: 'iPhone 14' },
          { label: 'Trạng thái', value: 'Mới', pill: 'blue' },
        ]}
      />

      <InputField
        label="Phản hồi cho người dùng"
        multiline
        defaultValue="Chúng tôi đang kiểm tra kết nối SSO..."
        icon="chatbubble-ellipses-outline"
      />
    </ScreenShell>
  );
};

// 93. Nhật ký hoạt động
export const A93ActivityLogsScreen: React.FC = () => {
  const [tab, setTab] = useState('Tất cả');
  return (
    <ScreenShell title="Nhật ký hoạt động" isAdmin adminTab="system">
      <InputField placeholder="Tìm theo người dùng, hành động..." icon="search-outline" />
      <SegmentedTabs items={['Tất cả', 'Đăng nhập', 'Dữ liệu']} active={tab} onChange={setTab} />
      <Card>
        <ListRow
          icon="lock-closed-outline"
          title="admin · Khóa tài khoản"
          subtitle="26/10 09:12 · IP 10.0.4.21"
        />
        <ListRow
          icon="document-text-outline"
          title="admin · Duyệt tài liệu"
          subtitle="26/10 08:50 · IP 10.0.4.21"
        />
        <ListRow
          icon="sync-outline"
          iconColor={COLORS.success}
          title="Hệ thống · Đồng bộ SSO"
          subtitle="26/10 02:00 · Thành công"
          badge={{ label: 'OK', tone: 'green' }}
        />
        <ListRow
          icon="warning-outline"
          iconColor={COLORS.danger}
          title="Đăng nhập thất bại ×3"
          subtitle="25/10 23:41 · IP lạ"
          badge={{ label: 'Cảnh báo', tone: 'red' }}
        />
      </Card>
    </ScreenShell>
  );
};
