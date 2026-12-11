import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import {
  Card,
  CheckboxRow,
  IllustrationCard,
  InputField,
  OtpCodeInput,
  PrimaryButton,
  ScreenShell,
  SecondaryButton,
  SelectField,
  ToggleRow,
} from '../../components/ui';
import { USER_PROFILE } from '../../data/mockData';
import { useNav } from '../../navigation/NavigationContext';
import { COLORS } from '../../theme/tokens';

// 19. Đăng ký
export const U19RegisterScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  return (
    <ScreenShell
      title="Đăng ký"
      subtitle="Tạo tài khoản bằng email sinh viên của trường"
      footer={
        <View style={{ gap: 10 }}>
          <PrimaryButton
            title="Tạo tài khoản"
            onPress={() => {
              showToast('Đã gửi mã OTP xác thực email');
              navigate('u21_verify_email');
            }}
          />
          <TouchableOpacity onPress={() => navigate('u02_login')} style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 13, color: COLORS.textSecondary }}>
              Đã có tài khoản? <Text style={{ color: COLORS.primary, fontWeight: '700' }}>Đăng nhập</Text>
            </Text>
          </TouchableOpacity>
        </View>
      }
    >
      <InputField label="Họ và tên" defaultValue={USER_PROFILE.name} icon="person-outline" />
      <InputField label="Email sinh viên" defaultValue={USER_PROFILE.loginEmail} icon="mail-outline" />
      <InputField label="MSSV" defaultValue={USER_PROFILE.mssv} icon="id-card-outline" />
      <InputField label="Mật khẩu" defaultValue="12345678" icon="lock-closed-outline" secure />
      <InputField label="Nhập lại mật khẩu" defaultValue="12345678" icon="lock-closed-outline" secure />
      <Card style={{ paddingVertical: 8 }}>
        <CheckboxRow label="Tôi đồng ý Điều khoản sử dụng & Chính sách bảo mật" defaultChecked />
      </Card>
    </ScreenShell>
  );
};

// 20. Quên mật khẩu
export const U20ForgotPasswordScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  return (
    <ScreenShell
      title="Quên mật khẩu"
      subtitle="Nhập email sinh viên, hệ thống sẽ gửi mã OTP xác thực"
      footer={
        <View style={{ gap: 10 }}>
          <PrimaryButton
            title="Gửi mã OTP"
            icon="send-outline"
            onPress={() => {
              showToast('Đã gửi mã OTP đến email');
              navigate('u21_verify_email');
            }}
          />
          <SecondaryButton title="Quay lại đăng nhập" onPress={() => navigate('u02_login')} />
        </View>
      }
    >
      <InputField
        label="Email"
        defaultValue={USER_PROFILE.loginEmail}
        icon="mail-outline"
        helper="Mã OTP có hiệu lực trong 5 phút"
      />
    </ScreenShell>
  );
};

// 21. Xác thực email
export const U21VerifyEmailScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  return (
    <ScreenShell
      title="Xác thực email"
      footer={
        <View style={{ gap: 10 }}>
          <PrimaryButton
            title="Xác nhận"
            icon="checkmark"
            onPress={() => {
              showToast('Xác thực email thành công');
              navigate('u22_reset_password');
            }}
          />
          <SecondaryButton title="Đổi email" onPress={() => navigate('u20_forgot_password')} />
        </View>
      }
    >
      <Text style={{ fontSize: 18, fontWeight: '800', color: COLORS.text }}>Nhập mã 6 số</Text>
      <Text style={{ fontSize: 13, color: COLORS.textMuted, marginTop: 4 }}>
        Mã đã được gửi tới {USER_PROFILE.loginEmail}
      </Text>
      <OtpCodeInput digits={['1', '2', '8', '4', '', '']} />
      <Text style={{ fontSize: 12.5, color: COLORS.textMuted }}>Gửi lại mã sau 00:42</Text>
    </ScreenShell>
  );
};

// 22. Đặt lại mật khẩu
export const U22ResetPasswordScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  return (
    <ScreenShell
      title="Đặt lại mật khẩu"
      footer={
        <PrimaryButton
          title="Đặt lại mật khẩu"
          onPress={() => {
            showToast('Đặt lại mật khẩu thành công');
            navigate('u23_account_security');
          }}
        />
      }
    >
      <InputField label="Mật khẩu mới" defaultValue="12345678" icon="lock-closed-outline" secure />
      <InputField label="Nhập lại mật khẩu mới" defaultValue="12345678" icon="lock-closed-outline" secure />
      <Text style={{ fontSize: 13.5, fontWeight: '700', color: COLORS.text, marginBottom: 8 }}>
        Yêu cầu mật khẩu
      </Text>
      <Card>
        <CheckboxRow label="Tối thiểu 8 ký tự" defaultChecked />
        <CheckboxRow label="Có chữ hoa và chữ số" defaultChecked />
        <CheckboxRow label="Có ký tự đặc biệt" defaultChecked={false} />
      </Card>
    </ScreenShell>
  );
};

// 23. Bảo mật tài khoản
export const U23AccountSecurityScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  return (
    <ScreenShell
      title="Bảo mật tài khoản"
      subtitle="Tăng bảo mật cho tài khoản sinh viên"
      footer={
        <View style={{ gap: 10 }}>
          <PrimaryButton
            title="Kích hoạt"
            icon="checkmark"
            onPress={() => {
              showToast('Đã bật bảo mật FaceID & OTP');
              navigate('u24_complete_profile');
            }}
          />
          <SecondaryButton title="Để sau" onPress={() => navigate('u24_complete_profile')} />
        </View>
      }
    >
      <IllustrationCard icon="scan-outline" title="Khung quét khuôn mặt" />
      <Card>
        <ToggleRow icon="happy-outline" title="Đăng nhập bằng FaceID" defaultValue />
        <ToggleRow
          icon="shield-checkmark-outline"
          iconColor={COLORS.warning}
          title="Xác thực 2 lớp (OTP)"
          defaultValue
        />
      </Card>
      <Text style={{ fontSize: 12, color: COLORS.textMuted, textAlign: 'center' }}>
        Có thể thay đổi sau trong Cá nhân › Cài đặt
      </Text>
    </ScreenShell>
  );
};

// 24. Hoàn tất hồ sơ
export const U24CompleteProfileScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  return (
    <ScreenShell
      title="Hoàn tất hồ sơ"
      subtitle="Chọn khoa & lớp để đồng bộ thời khóa biểu"
      footer={
        <PrimaryButton
          title="Hoàn tất"
          onPress={() => {
            showToast('Hồ sơ đã sẵn sàng!');
            navigate('u03_home');
          }}
        />
      }
    >
      <InputField label="Trường" defaultValue={USER_PROFILE.school} icon="school-outline" />
      <SelectField label="Khoa" value="Khoa học Máy tính" icon="business-outline" />
      <SelectField label="Lớp sinh hoạt" value={USER_PROFILE.className} icon="people-outline" />
      <SelectField
        label="Khóa"
        value={USER_PROFILE.cohort}
        icon="ribbon-outline"
      />
      <Text style={{ fontSize: 12, color: COLORS.textMuted }}>
        Dữ liệu đồng bộ từ hệ thống SSO của trường
      </Text>
    </ScreenShell>
  );
};
