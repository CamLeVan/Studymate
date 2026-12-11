import React, { useState } from 'react';
import { Text, View } from 'react-native';
import {
  Card,
  CheckboxRow,
  IllustrationCard,
  InputField,
  ListRow,
  PrimaryButton,
  ScreenShell,
  SecondaryButton,
  SectionHeader,
  SegmentedTabs,
} from '../../components/ui';
import { useNav } from '../../navigation/NavigationContext';
import { COLORS } from '../../theme/tokens';

// 57. Trợ giúp & hỗ trợ
export const U57HelpSupportScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  return (
    <ScreenShell title="Trợ giúp & hỗ trợ" userTab="profile">
      <InputField placeholder="Tìm câu hỏi thường gặp..." icon="search-outline" />

      <SectionHeader title="Câu hỏi thường gặp" />
      <Card>
        <ListRow
          icon="people-outline"
          iconColor={COLORS.purple}
          title="Cách tham gia nhóm bằng mã?"
          onPress={() => navigate('u11_join_group')}
        />
        <ListRow
          icon="sync-outline"
          title="Đồng bộ thời khóa biểu từ SSO"
          onPress={() => showToast('Thời khóa biểu đồng bộ tự động mỗi 24h')}
        />
        <ListRow
          icon="lock-closed-outline"
          iconColor={COLORS.warning}
          title="Quên mật khẩu phải làm sao?"
          onPress={() => navigate('u20_forgot_password')}
        />
      </Card>

      <SectionHeader title="Liên hệ" />
      <Card>
        <ListRow
          icon="chatbubbles-outline"
          iconColor={COLORS.success}
          title="Chat với bộ phận hỗ trợ"
          onPress={() => showToast('Đang kết nối bộ phận hỗ trợ VKU...')}
        />
        <ListRow
          icon="mail-outline"
          iconColor={COLORS.purple}
          title="Gửi phản hồi"
          onPress={() => navigate('u58_send_feedback')}
        />
      </Card>
    </ScreenShell>
  );
};

// 58. Gửi phản hồi
export const U58SendFeedbackScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  const [type, setType] = useState('Góp ý');
  return (
    <ScreenShell
      title="Gửi phản hồi"
      footer={
        <PrimaryButton
          title="Gửi phản hồi"
          icon="send-outline"
          onPress={() => {
            showToast('Cảm ơn bạn! Phản hồi đã được gửi.');
            goBack();
          }}
        />
      }
    >
      <SegmentedTabs items={['Góp ý', 'Báo lỗi', 'Khác']} active={type} onChange={setType} />
      <InputField label="Tiêu đề" defaultValue="Muốn thêm chế độ xem lịch theo tháng" icon="create-outline" />
      <InputField
        label="Nội dung"
        multiline
        placeholder="Mô tả chi tiết góp ý của bạn..."
      />
      <IllustrationCard icon="image-outline" title="Đính kèm ảnh chụp màn hình" />
      <Card style={{ paddingVertical: 8 }}>
        <CheckboxRow label="Cho phép liên hệ lại qua email" defaultChecked />
      </Card>
    </ScreenShell>
  );
};

// 59. Trạng thái mất kết nối
export const U59OfflineStateScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  return (
    <ScreenShell title="Trang chủ" userTab="home">
      <Card tone="amber">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Text style={{ fontSize: 13, fontWeight: '600', color: COLORS.warningText, flex: 1 }}>
            Không có kết nối mạng · Đang dùng dữ liệu đã lưu
          </Text>
        </View>
      </Card>

      <IllustrationCard
        icon="cloud-offline-outline"
        tone="amber"
        title="Không có kết nối"
        subtitle="Kiểm tra Wi-Fi/4G rồi thử lại. Bạn vẫn xem được lịch học và tài liệu đã lưu."
      />

      <View style={{ gap: 10 }}>
        <PrimaryButton
          title="Thử lại"
          icon="refresh-outline"
          onPress={() => {
            showToast('Đã khôi phục kết nối mạng');
            navigate('u03_home');
          }}
        />
        <SecondaryButton
          title="Xem dữ liệu offline"
          onPress={() => navigate('u46_saved_docs')}
        />
      </View>
    </ScreenShell>
  );
};

// 60. Trạng thái trống nhóm học
export const U60EmptyGroupsScreen: React.FC = () => {
  const { navigate } = useNav();
  return (
    <ScreenShell title="Nhóm học" userTab="groups">
      <IllustrationCard
        icon="people-outline"
        title="Bạn chưa tham gia nhóm nào"
        subtitle="Tạo nhóm mới hoặc nhập mã để cộng tác cùng bạn học."
      />
      <View style={{ gap: 10 }}>
        <SecondaryButton
          title="Nhập mã nhóm"
          onPress={() => navigate('u11_join_group')}
        />
        <PrimaryButton
          title="+ Tạo nhóm mới"
          onPress={() => navigate('u31_create_group')}
        />
      </View>
    </ScreenShell>
  );
};
