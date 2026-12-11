import React from 'react';
import { Text, TouchableOpacity, View } from '../../theme/themed-native';
import {
  Card,
  CheckboxRow,
  IllustrationCard,
  InputField,
  OtpCodeInput,
  PrimaryButton,
  ScreenShell,
  SecondaryButton,
} from '../../components/ui';
import { useNav } from '../../navigation/NavigationContext';
import { COLORS } from '../../theme/tokens';
import { api } from '../../services/api';

// 19. Đăng ký
export const U19RegisterScreen: React.FC = () => {
  const { navigate, showToast,setAuthCode,setAuthEmail,setAuthPurpose } = useNav();
  const [email,setEmail]=React.useState('');const [password,setPassword]=React.useState('');const [confirm,setConfirm]=React.useState('');const [name,setName]=React.useState('');const [busy,setBusy]=React.useState(false);
  return (
    <ScreenShell
      title="Đăng ký"
      subtitle="Tạo tài khoản bằng email sinh viên của trường"
      footer={
        <View style={{ gap: 10 }}>
          <PrimaryButton
            title={busy?'Đang tạo tài khoản...':'Tạo tài khoản'}
            onPress={async()=>{if(password!==confirm){showToast('Mật khẩu xác nhận không khớp');return}try{setBusy(true);const result=await api.auth.register({email,password});setAuthEmail(result.account.email);setAuthCode(result.verificationCode??'');setAuthPurpose('verify');showToast('Tài khoản đã tạo. Xác minh email để đăng nhập.');navigate('u21_verify_email')}catch{showToast('Không thể tạo tài khoản. Kiểm tra thông tin.')}finally{setBusy(false)}}}
          />
          <TouchableOpacity onPress={() => navigate('u02_login')} style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 13, color: COLORS.textSecondary }}>
              Đã có tài khoản? <Text style={{ color: COLORS.primary, fontWeight: '700' }}>Đăng nhập</Text>
            </Text>
          </TouchableOpacity>
        </View>
      }
    >
      <InputField label="Họ và tên" value={name} onChangeText={setName} icon="person-outline" />
      <InputField label="Email sinh viên" value={email} onChangeText={setEmail} icon="mail-outline" />
      <Text>MSSV được cập nhật trong hồ sơ sau khi đăng ký.</Text>
      <InputField label="Mật khẩu" value={password} onChangeText={setPassword} icon="lock-closed-outline" secure />
      <InputField label="Nhập lại mật khẩu" value={confirm} onChangeText={setConfirm} icon="lock-closed-outline" secure />
      <Card style={{ paddingVertical: 8 }}>
        <CheckboxRow label="Tôi đồng ý Điều khoản sử dụng & Chính sách bảo mật" defaultChecked />
      </Card>
    </ScreenShell>
  );
};

// 20. Quên mật khẩu
export const U20ForgotPasswordScreen: React.FC = () => {
  const { navigate, showToast,setAuthEmail,setAuthCode,setAuthPurpose } = useNav();const [email,setEmail]=React.useState('');
  return (
    <ScreenShell
      title="Quên mật khẩu"
      subtitle="Nhập email sinh viên, hệ thống sẽ gửi mã OTP xác thực"
      footer={
        <View style={{ gap: 10 }}>
          <PrimaryButton
            title="Gửi mã OTP"
            icon="send-outline"
            onPress={async()=>{try{const result=await api.auth.requestReset(email);setAuthEmail(email);setAuthCode(result.code??'');setAuthPurpose('reset');showToast('Nếu email tồn tại, mã khôi phục đã được gửi');navigate('u21_verify_email')}catch{showToast('Không thể gửi yêu cầu khôi phục')}}}
          />
          <SecondaryButton title="Quay lại đăng nhập" onPress={() => navigate('u02_login')} />
        </View>
      }
    >
      <InputField
        label="Email"
        value={email}
        onChangeText={setEmail}
        icon="mail-outline"
        helper="Mã OTP có hiệu lực trong 5 phút"
      />
    </ScreenShell>
  );
};

// 21. Xác thực email
export const U21VerifyEmailScreen: React.FC = () => {
  const { navigate, showToast,authCode,setAuthCode,authEmail,authPurpose } = useNav();
  return (
    <ScreenShell
      title="Xác thực email"
      footer={
        <View style={{ gap: 10 }}>
          <PrimaryButton
            title="Xác nhận"
            icon="checkmark"
            onPress={async()=>{if(authPurpose==='reset'){navigate('u22_reset_password');return}try{await api.auth.verifyEmail(authCode);showToast('Xác thực email thành công');navigate('u02_login')}catch{showToast('Mã xác minh không hợp lệ hoặc đã hết hạn')}}}
          />
          <SecondaryButton title="Đổi email" onPress={() => navigate('u20_forgot_password')} />
        </View>
      }
    >
      <Text style={{ fontSize: 18, fontWeight: '800', color: COLORS.text }}>Nhập mã 6 số</Text>
      <Text style={{ fontSize: 13, color: COLORS.textMuted, marginTop: 4 }}>
        Mã đã được gửi tới {authEmail}
      </Text>
      <OtpCodeInput digits={authCode.slice(0,6).padEnd(6,' ').split('')} />
      <InputField label="Mã xác minh" value={authCode} onChangeText={setAuthCode} icon="key-outline" />
      <Text style={{ fontSize: 12.5, color: COLORS.textMuted }}>Gửi lại mã sau 00:42</Text>
    </ScreenShell>
  );
};

// 22. Đặt lại mật khẩu
export const U22ResetPasswordScreen: React.FC = () => {
  const { navigate, showToast,authCode } = useNav();const [password,setPassword]=React.useState('');const [confirm,setConfirm]=React.useState('');
  return (
    <ScreenShell
      title="Đặt lại mật khẩu"
      footer={
        <PrimaryButton
          title="Đặt lại mật khẩu"
          onPress={async()=>{if(password!==confirm){showToast('Mật khẩu xác nhận không khớp');return}try{await api.auth.confirmReset(authCode,password);showToast('Đặt lại mật khẩu thành công');navigate('u02_login')}catch{showToast('Mã hết hạn hoặc mật khẩu không hợp lệ')}}}
        />
      }
    >
      <InputField label="Mật khẩu mới" value={password} onChangeText={setPassword} icon="lock-closed-outline" secure />
      <InputField label="Nhập lại mật khẩu mới" value={confirm} onChangeText={setConfirm} icon="lock-closed-outline" secure />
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
// TODO: [ADVANCED - MOCKED] FaceID and TOTP enrollment need native device and backend adapters.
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
              showToast('FaceID & OTP cần cấu hình máy chủ.');
            }}
          />
          <SecondaryButton title="Để sau" onPress={() => navigate('u24_complete_profile')} />
        </View>
      }
    >
      <IllustrationCard icon="scan-outline" title="Khung quét khuôn mặt" />
      <Card>
        <Text>FaceID và xác thực 2 lớp chưa được cấu hình. Tiếp tục thiết lập hồ sơ để dùng đăng nhập bằng mật khẩu.</Text>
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
  const [name,setName]=React.useState('');const [studentCode,setStudentCode]=React.useState('');const [busy,setBusy]=React.useState(false);const [loading,setLoading]=React.useState(true);const [error,setError]=React.useState('');
  React.useEffect(()=>{let active=true;api.profile.get().then(profile=>{if(active){setName(profile.displayName);setStudentCode(profile.studentCode||'')}}).catch(()=>{if(active)setError('Không tải được hồ sơ.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  const save=async()=>{try{setBusy(true);setError('');await api.profile.save({displayName:name.trim(),studentCode:studentCode.trim()});showToast('Đã lưu hồ sơ');navigate('u03_home')}catch{setError('Không lưu được hồ sơ. Kiểm tra họ tên và MSSV.')}finally{setBusy(false)}};
  return (
    <ScreenShell
      title="Hoàn tất hồ sơ"
      subtitle="Chọn khoa & lớp để đồng bộ thời khóa biểu"
      footer={
        <PrimaryButton
          title={busy?'Đang lưu...':'Hoàn tất'}
          onPress={save}
        />
      }
    >
      {loading&&<Text>Đang tải hồ sơ...</Text>}{!!error&&<Text>{error}</Text>}
      <InputField label="Họ và tên" value={name} onChangeText={setName} icon="person-outline" />
      <InputField label="MSSV" value={studentCode} onChangeText={setStudentCode} icon="id-card-outline" />
      <Text style={{ fontSize: 12, color: COLORS.textMuted }}>
        Khoa, lớp và khóa sẽ xuất hiện khi adapter SSO của trường được tích hợp.
      </Text>
    </ScreenShell>
  );
};
