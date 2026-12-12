import React from 'react';
import { Text, TouchableOpacity, View } from '../../theme/themed-native';
import {
  Card,
  IllustrationCard,
  InputField,
  OtpCodeInput,
  PrimaryButton,
  ScreenShell,
  SecondaryButton,
} from '../../components/ui';
import { useNav } from '../../navigation/NavigationContext';
import { COLORS } from '../../theme/tokens';
import { api, ApiError } from '../../services/api';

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
            onPress={async()=>{
              if(!email.trim()||!email.includes('@')){showToast('Vui lòng nhập email hợp lệ');return}
              if(password.length<12){showToast('Mật khẩu cần tối thiểu 12 ký tự');return}
              if(password!==confirm){showToast('Mật khẩu xác nhận không khớp');return}
              try{
                setBusy(true);
                const result=await api.auth.register({email:email.trim(),password,displayName:name.trim()||undefined});
                setAuthEmail(result.account.email);
                setAuthCode(result.verificationCode??'');
                setAuthPurpose('verify');
                showToast('Tài khoản đã tạo. Xác minh email để đăng nhập.');
                navigate('u21_verify_email');
              }catch(err){
                if(err instanceof ApiError && err.status===409){showToast('Email này đã được đăng ký.')}
                else{showToast('Không thể tạo tài khoản. Kiểm tra email và mật khẩu (>= 12 ký tự).')}
              }finally{setBusy(false)}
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
      <InputField label="Họ và tên" value={name} onChangeText={setName} icon="person-outline" />
      <InputField label="Email sinh viên" value={email} onChangeText={setEmail} keyboardType="email-address" icon="mail-outline" />
      <InputField label="Mật khẩu" value={password} onChangeText={setPassword} helper="Tối thiểu 12 ký tự" icon="lock-closed-outline" secure />
      <InputField label="Nhập lại mật khẩu" value={confirm} onChangeText={setConfirm} icon="lock-closed-outline" secure />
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
      <Text style={{ fontSize: 18, fontWeight: '800', color: COLORS.text }}>Nhập mã xác minh</Text>
      <Text style={{ fontSize: 13, color: COLORS.textMuted, marginTop: 4 }}>
        Mã đã được gửi tới {authEmail || 'email của bạn'}
      </Text>
      <OtpCodeInput digits={authCode.slice(0,6).padEnd(6,' ').split('')} />
      <InputField label="Mã xác minh đầy đủ" value={authCode} onChangeText={setAuthCode} icon="key-outline" />
      <SecondaryButton
        title="Gửi lại mã xác minh"
        icon="refresh-outline"
        onPress={async () => {
          if (!authEmail) { showToast('Chưa có email để gửi lại mã'); return; }
          try {
            const res = authPurpose === 'reset'
              ? await api.auth.requestReset(authEmail)
              : await api.auth.resendVerification(authEmail);
            const nextCode = 'verificationCode' in res ? res.verificationCode : ('code' in res ? res.code : undefined);
            if (nextCode) setAuthCode(nextCode);
            showToast('Đã gửi lại mã xác minh');
          } catch { showToast('Không thể gửi lại mã'); }
        }}
      />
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
          onPress={async()=>{
            if(password.length<12){showToast('Mật khẩu mới cần tối thiểu 12 ký tự');return}
            if(password!==confirm){showToast('Mật khẩu xác nhận không khớp');return}
            try{await api.auth.confirmReset(authCode,password);showToast('Đặt lại mật khẩu thành công');navigate('u02_login')}catch{showToast('Mã hết hạn hoặc mật khẩu không hợp lệ')}
          }}
        />
      }
    >
      <InputField label="Mật khẩu mới" value={password} onChangeText={setPassword} helper="Tối thiểu 12 ký tự" icon="lock-closed-outline" secure />
      <InputField label="Nhập lại mật khẩu mới" value={confirm} onChangeText={setConfirm} icon="lock-closed-outline" secure />
    </ScreenShell>
  );
};

// 23. Bảo mật tài khoản (TOTP 2FA)
export const U23AccountSecurityScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  const [enabled, setEnabled] = React.useState(false);
  const [secret, setSecret] = React.useState('');
  const [code, setCode] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  React.useEffect(() => {
    let active = true;
    api.auth.totpStatus().then((r) => { if (active) setEnabled(r.enabled); }).catch(() => undefined);
    return () => { active = false; };
  }, []);
  const startSetup = async () => {
    try {
      setBusy(true);
      const res = await api.auth.totpSetup();
      setSecret(res.secret);
      showToast('Đã tạo khóa 2FA. Nhập mã 6 số từ ứng dụng Authenticator.');
    } catch { showToast('Cần đăng nhập để cấu hình 2FA.'); }
    finally { setBusy(false); }
  };
  const confirmEnable = async () => {
    try {
      setBusy(true);
      await api.auth.totpEnable(code.trim());
      setEnabled(true); setSecret(''); setCode('');
      showToast('Đã kích hoạt bảo mật 2 lớp (TOTP)');
    } catch { showToast('Mã 6 số không đúng hoặc đã hết hạn.'); }
    finally { setBusy(false); }
  };
  const disable = async () => {
    try {
      setBusy(true);
      await api.auth.totpDisable();
      setEnabled(false); setSecret('');
      showToast('Đã tắt bảo mật 2 lớp');
    } catch { showToast('Không thể tắt 2FA.'); }
    finally { setBusy(false); }
  };
  return (
    <ScreenShell
      title="Bảo mật tài khoản"
      subtitle="Xác thực 2 lớp (TOTP Authenticator) cho tài khoản"
      footer={
        <View style={{ gap: 10 }}>
          {!enabled && !secret && (
            <PrimaryButton title={busy ? 'Đang tạo khóa...' : 'Thiết lập 2FA (TOTP)'} icon="shield-checkmark-outline" onPress={startSetup} />
          )}
          {!enabled && !!secret && (
            <PrimaryButton title={busy ? 'Đang xác nhận...' : 'Kích hoạt 2FA'} icon="checkmark" onPress={confirmEnable} />
          )}
          {enabled && (
            <SecondaryButton title={busy ? 'Đang tắt...' : 'Tắt bảo mật 2 lớp'} onPress={disable} />
          )}
          <SecondaryButton title="Tiếp tục hồ sơ" onPress={() => navigate('u24_complete_profile')} />
        </View>
      }
    >
      <IllustrationCard icon="shield-checkmark-outline" title={enabled ? '2FA (TOTP) đang bật' : 'Bảo mật 2 lớp (TOTP)'} />
      {!!secret && (
        <Card tone="blue">
          <Text style={{ fontWeight: '700', color: COLORS.text }}>Khóa bí mật (Base32):</Text>
          <Text selectable style={{ marginTop: 4, color: COLORS.primary, fontWeight: '700' }}>{secret}</Text>
          <InputField label="Nhập mã 6 số từ Authenticator" value={code} onChangeText={setCode} icon="key-outline" keyboardType="numeric" />
        </Card>
      )}
      <Card>
        <Text>{enabled ? 'Tài khoản của bạn đã được bảo vệ bằng mã TOTP 6 số.' : 'Bấm Thiết lập 2FA để tạo khóa bí mật dùng với Google Authenticator / Authy.'}</Text>
      </Card>
    </ScreenShell>
  );
};

// 24. Hoàn tất hồ sơ
export const U24CompleteProfileScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  const [name,setName]=React.useState('');const [studentCode,setStudentCode]=React.useState('');const [faculty,setFaculty]=React.useState('');const [cohort,setCohort]=React.useState('');const [busy,setBusy]=React.useState(false);const [loading,setLoading]=React.useState(true);const [error,setError]=React.useState('');
  React.useEffect(()=>{let active=true;api.profile.get().then(profile=>{if(active){setName(profile.displayName);setStudentCode(profile.studentCode||'');setFaculty(profile.faculty||'');setCohort(profile.cohort||'')}}).catch(()=>{if(active)setError('Chưa có hồ sơ, hãy nhập thông tin.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  const save=async()=>{try{setBusy(true);setError('');await api.profile.save({displayName:name.trim(),studentCode:studentCode.trim()||undefined,faculty:faculty.trim()||undefined,cohort:cohort.trim()||undefined});showToast('Đã lưu hồ sơ');navigate('u03_home')}catch{setError('Không lưu được hồ sơ. Kiểm tra họ tên và MSSV.')}finally{setBusy(false)}};
  return (
    <ScreenShell
      title="Hoàn tất hồ sơ"
      subtitle="Cập nhật thông tin sinh viên, khoa và khóa học"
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
      <InputField label="Khoa" value={faculty} onChangeText={setFaculty} placeholder="VD: Khoa KHMT / CNTT" icon="school-outline" />
      <InputField label="Khóa" value={cohort} onChangeText={setCohort} placeholder="VD: K22, K23" icon="calendar-outline" />
    </ScreenShell>
  );
};
