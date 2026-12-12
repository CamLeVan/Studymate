import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View , LinearGradient } from '../../theme/themed-native';
import {
  AvatarCircle,
  Card,
  CheckboxRow,
  ConfirmModalOverlay,
  IllustrationCard,
  InputField,
  KeyValueTable,
  ListRow,
  PillBadge,
  PrimaryButton,
  ScreenShell,
  SecondaryButton,
  SectionHeader,
  SegmentedTabs,
  ToggleRow,
} from '../../components/ui';
import { useNav } from '../../navigation/NavigationContext';
import { COLORS, RADII, SHADOWS, SPACING } from '../../theme/tokens';
import { U18ProfileScreen } from './CoreScreens';
import { api, type Course, type Profile } from '../../services/api';

// 50. Thông tin cá nhân
export const U50PersonalInfoScreen: React.FC = () => {
  const { navigate } = useNav();
  const [profile,setProfile]=React.useState<Profile|null>(null);const [error,setError]=React.useState('');
  React.useEffect(()=>{api.profile.get().then(setProfile).catch(()=>setError('Không tải được hồ sơ'))},[]);
  return (
    <ScreenShell
      title="Thông tin cá nhân"
      footer={
        <PrimaryButton
          title="Chỉnh sửa hồ sơ"
          onPress={() => navigate('u51_edit_profile')}
        />
      }
    >
      <LinearGradient colors={['#155EEF', '#0B46C6']} style={styles.hero}>
        <AvatarCircle initials={(profile?.displayName??'?').slice(0,2).toUpperCase()} size={56} color="rgba(255,255,255,0.22)" />
        <Text style={styles.heroName}>{profile?.displayName??(error||'Đang tải...')}</Text>
        <Text style={styles.heroSub}>
          MSSV: {profile?.studentCode??'—'}
        </Text>
        <View style={{ marginTop: 8 }}>
          <PillBadge label="Sinh viên" tone="blue" />
        </View>
      </LinearGradient>

      <KeyValueTable
        rows={[
          { label: 'Họ và tên', value: profile?.displayName??'—' },
          { label: 'Mã sinh viên', value: profile?.studentCode??'—' },
          { label: 'Số điện thoại', value: profile?.phone??'—' },
          { label: 'Ngôn ngữ', value: profile?.locale??'—' },
        ]}
      />

      <SecondaryButton
        title="Đổi mật khẩu"
        icon="key-outline"
        onPress={() => navigate('u54_change_password')}
      />
    </ScreenShell>
  );
};

// 51. Chỉnh sửa hồ sơ
export const U51EditProfileScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  const [profile,setProfile]=React.useState<Profile|null>(null);const [name,setName]=React.useState('');const [phone,setPhone]=React.useState('');const [dob,setDob]=React.useState('');const [faculty,setFaculty]=React.useState('');const [cohort,setCohort]=React.useState('');const [busy,setBusy]=React.useState(false);
  React.useEffect(()=>{api.profile.get().then(p=>{setProfile(p);setName(p.displayName);setPhone(p.phone??'');setDob(p.dateOfBirth??'');setFaculty(p.faculty??'');setCohort(p.cohort??'')}).catch(()=>showToast('Chưa có hồ sơ, hãy nhập thông tin'))},[showToast]);
  const save=async()=>{try{setBusy(true);await api.profile.save({displayName:name,phone:phone||undefined,dateOfBirth:dob.trim()||undefined,faculty:faculty.trim()||undefined,cohort:cohort.trim()||undefined,studentCode:profile?.studentCode,locale:profile?.locale,timezone:profile?.timezone});showToast('Đã cập nhật hồ sơ');goBack()}catch{showToast('Không thể lưu hồ sơ')}finally{setBusy(false)}};
  return (
    <ScreenShell
      title="Chỉnh sửa hồ sơ"
      rightElement={
        <TouchableOpacity
          onPress={save}
        >
          <Text style={{ fontSize: 14, fontWeight: '700', color: COLORS.primary }}>Lưu</Text>
        </TouchableOpacity>
      }
      footer={
        <PrimaryButton
          title={busy?'Đang lưu...':'Lưu thay đổi'}
          icon="checkmark"
          onPress={save}
        />
      }
    >
      <IllustrationCard icon="camera-outline" title="Ảnh đại diện · Chạm để đổi ảnh" />
      <InputField label="Họ và tên" value={name} onChangeText={setName} icon="person-outline" />
      <InputField label="Ngày sinh" value={dob} onChangeText={setDob} placeholder="YYYY-MM-DD" icon="calendar-outline" />
      <InputField label="Số điện thoại" value={phone} onChangeText={setPhone} icon="call-outline" />
      <InputField label="Khoa" value={faculty} onChangeText={setFaculty} placeholder="VD: CNTT" icon="school-outline" />
      <InputField label="Khóa" value={cohort} onChangeText={setCohort} placeholder="VD: K22" icon="people-outline" />
    </ScreenShell>
  );
};

// 52. Môn học đã đăng ký
export const U52RegisteredCoursesScreen: React.FC = () => {
  const { navigate, showToast,setSelectedCourseId } = useNav();
  const [tab, setTab] = React.useState('HK1 2026-27');
  const [courses,setCourses]=React.useState<Course[]>([]);const [loading,setLoading]=React.useState(true);const [error,setError]=React.useState('');React.useEffect(()=>{api.courses.list().then(r=>setCourses(r.items)).catch(()=>setError('Không tải được môn học')).finally(()=>setLoading(false))},[]);
  return (
    <ScreenShell title="Môn học đã đăng ký" userTab="profile">
      <SegmentedTabs items={['HK1 2026-27', 'Đã học']} active={tab} onChange={setTab} />
      {loading?<Text>Đang tải môn học...</Text>:error?<Text>{error}</Text>:null}
      <Card>
        {courses.map(course=><ListRow key={course.id} icon="book-outline" title={`${course.title} (${course.code})`} subtitle={`${course.credits} tín chỉ`} onPress={() => {setSelectedCourseId(course.id);navigate('u13_course_detail')}} />)}
        {!loading&&!error&&courses.length===0?<Text>Chưa có môn học đã đăng ký</Text>:null}
      </Card>

      <KeyValueTable rows={[{ label: 'Tổng cộng', value: `${courses.reduce((sum,c)=>sum+c.credits,0)} tín chỉ · ${courses.length} môn` }]} />
      <SecondaryButton
        title="+ Đăng ký thêm môn"
        onPress={() => showToast('Cổng đăng ký tín chỉ mở theo lịch Phòng Đào tạo')}
      />
    </ScreenShell>
  );
};

// 53. Cài đặt nhắc việc
export const U53ReminderSettingsScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  const [flags,setFlags]=React.useState({urgent:true,upcoming:true,newTask:true,comments:false,groupProgress:true});const [quietFrom,setQuietFrom]=React.useState('22:00');const [quietTo,setQuietTo]=React.useState('06:30');const [loading,setLoading]=React.useState(true);const [busy,setBusy]=React.useState(false);const [error,setError]=React.useState('');
  React.useEffect(()=>{let active=true;api.preferences.get().then(result=>{if(active&&result.taskReminders){const {quietFrom:from,quietTo:to,...rest}=result.taskReminders;setFlags(rest);setQuietFrom(from);setQuietTo(to)}}).catch(()=>{if(active)setError('Không tải được cài đặt nhắc việc.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  const save=async()=>{try{setBusy(true);await api.preferences.save({taskReminders:{...flags,quietFrom,quietTo}});showToast('Đã lưu cài đặt nhắc việc');goBack()}catch{setError('Không lưu được cài đặt nhắc việc hoặc giờ yên tĩnh không hợp lệ.')}finally{setBusy(false)}};
  return (
    <ScreenShell
      title="Cài đặt nhắc việc"
      footer={
        <PrimaryButton
          title={busy?'Đang lưu...':'Lưu cài đặt'}
          icon="checkmark"
          onPress={save}
        />
      }
    >
      {loading&&<Text>Đang tải cài đặt...</Text>}{!!error&&<Text>{error}</Text>}
      <Card><ToggleRow icon="alarm-outline" title="Deadline gấp (dưới 24 giờ)" value={flags.urgent} onValueChange={next=>setFlags(current=>({...current,urgent:next}))}/><ToggleRow icon="calendar-outline" iconColor={COLORS.warning} title="Deadline sắp tới (dưới 3 ngày)" value={flags.upcoming} onValueChange={next=>setFlags(current=>({...current,upcoming:next}))}/><ToggleRow icon="checkmark-circle-outline" iconColor={COLORS.success} title="Việc mới được giao" value={flags.newTask} onValueChange={next=>setFlags(current=>({...current,newTask:next}))}/><ToggleRow icon="chatbubble-outline" iconColor={COLORS.purple} title="Bình luận & nhận xét" value={flags.comments} onValueChange={next=>setFlags(current=>({...current,comments:next}))}/><ToggleRow icon="people-outline" title="Tiến độ nhóm" value={flags.groupProgress} onValueChange={next=>setFlags(current=>({...current,groupProgress:next}))}/></Card>

      <SectionHeader title="Giờ yên tĩnh" />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <InputField label="Từ" value={quietFrom} onChangeText={setQuietFrom} icon="moon-outline" />
        </View>
        <View style={{ flex: 1 }}>
          <InputField label="Đến" value={quietTo} onChangeText={setQuietTo} icon="sunny-outline" />
        </View>
      </View>
    </ScreenShell>
  );
};

// 54. Đổi mật khẩu
export const U54ChangePasswordScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  const [current,setCurrent]=React.useState('');const [next,setNext]=React.useState('');const [confirm,setConfirm]=React.useState('');const [busy,setBusy]=React.useState(false);
  return (
    <ScreenShell
      title="Đổi mật khẩu"
      footer={
        <PrimaryButton
          title={busy?'Đang cập nhật...':'Cập nhật mật khẩu'}
          icon="checkmark"
          onPress={async()=>{if(next!==confirm){showToast('Mật khẩu xác nhận không khớp');return}try{setBusy(true);await api.auth.changePassword(current,next);showToast('Đã cập nhật mật khẩu');goBack()}catch{showToast('Không thể đổi mật khẩu')}finally{setBusy(false)}}}
        />
      }
    >
      <InputField label="Mật khẩu hiện tại" value={current} onChangeText={setCurrent} icon="lock-closed-outline" secure />
      <InputField label="Mật khẩu mới" value={next} onChangeText={setNext} icon="lock-closed-outline" secure />
      <InputField label="Nhập lại mật khẩu mới" value={confirm} onChangeText={setConfirm} icon="lock-closed-outline" secure />
      <Card>
        <CheckboxRow label="Tối thiểu 8 ký tự" defaultChecked />
        <CheckboxRow label="Có chữ hoa và chữ số" defaultChecked />
        <CheckboxRow label="Khác mật khẩu cũ" defaultChecked />
      </Card>
    </ScreenShell>
  );
};

// 55. Ngôn ngữ & giao diện
export const U55LanguageThemeScreen: React.FC = () => {
  const {
    goBack,
    showToast,
    languageMode,
    setLanguageMode,
    themeMode,
    setThemeMode,
    fontSizeMode,
    setFontSizeMode,
  } = useNav();
  const [reducedMotion,setReducedMotion]=React.useState(false);const [highContrast,setHighContrast]=React.useState(false);
  const [loading,setLoading]=React.useState(true);const [busy,setBusy]=React.useState(false);const [error,setError]=React.useState('');
  React.useEffect(()=>{let active=true;api.preferences.get().then(result=>{if(active&&result.appearance){setLanguageMode(result.appearance.language);setThemeMode(result.appearance.theme);setFontSizeMode(result.appearance.fontSize);setReducedMotion(Boolean(result.appearance.reducedMotion));setHighContrast(Boolean(result.appearance.highContrast))}}).catch(()=>{if(active)setError('Không tải được giao diện đã lưu.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[setLanguageMode,setThemeMode,setFontSizeMode]);
  const save=async()=>{try{setBusy(true);await api.preferences.save({appearance:{language:languageMode,theme:themeMode,fontSize:fontSizeMode,reducedMotion,highContrast}});showToast('Đã lưu tùy chọn giao diện');goBack()}catch{setError('Không lưu được tùy chọn giao diện.')}finally{setBusy(false)}};

  return (
    <ScreenShell
      title="Ngôn ngữ & giao diện"
      footer={
        <PrimaryButton
          title={busy?'Đang lưu...':'Áp dụng'}
          onPress={save}
        />
      }
    >
      {loading&&<Text>Đang tải tùy chọn...</Text>}{!!error&&<Text>{error}</Text>}
      <SectionHeader title="Ngôn ngữ" />
      <SegmentedTabs
        items={['Tiếng Việt', 'English']}
        active={languageMode}
        onChange={(v) => setLanguageMode(v as 'Tiếng Việt' | 'English')}
      />

      <SectionHeader title="Giao diện" />
      <SegmentedTabs
        items={['Sáng', 'Tối', 'Tự động']}
        active={themeMode}
        onChange={(v) => setThemeMode(v as 'Sáng' | 'Tối' | 'Tự động')}
      />

      <SectionHeader title="Cỡ chữ" />
      <SegmentedTabs
        items={['Nhỏ', 'Vừa', 'Lớn']}
        active={fontSizeMode}
        onChange={(v) => setFontSizeMode(v as 'Nhỏ' | 'Vừa' | 'Lớn')}
      />

      <Card>
        <ToggleRow icon="sparkles-outline" title="Giảm chuyển động" value={reducedMotion} onValueChange={setReducedMotion} />
        <ToggleRow icon="contrast-outline" iconColor={COLORS.warning} title="Tương phản cao" value={highContrast} onValueChange={setHighContrast} />
      </Card>

      <IllustrationCard
        icon="phone-portrait-outline"
        title="Xem trước giao diện"
        subtitle={`${languageMode} · Giao diện ${themeMode} · Cỡ chữ ${fontSizeMode}`}
      />
    </ScreenShell>
  );
};

// 56. Modal xác nhận đăng xuất
export const U56LogoutModalScreen: React.FC = () => {
  const { goBack, reset, showToast } = useNav();
  return (
    <ConfirmModalOverlay
      backdrop={<U18ProfileScreen />}
      icon="log-out-outline"
      title="Đăng xuất?"
      message="Bạn sẽ cần đăng nhập lại bằng email sinh viên. Dữ liệu chưa đồng bộ sẽ được lưu trên thiết bị."
      confirmLabel="Đăng xuất"
      onCancel={goBack}
      onConfirm={async()=>{try{await api.auth.logout()}catch{showToast('Máy chủ chưa xác nhận đăng xuất.')}finally{reset('u02_login')}}}
    />
  );
};

const styles = StyleSheet.create({
  hero: {
    borderRadius: RADII.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.md,
    ...SHADOWS.hero,
  },
  heroName: { fontSize: 18, fontWeight: '800', color: '#FFFFFF', marginTop: 10 },
  heroSub: { fontSize: 12.5, color: 'rgba(255,255,255,0.86)', marginTop: 2 },
});
