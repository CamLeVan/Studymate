import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View , LinearGradient } from '../../theme/themed-native';
import {
  AvatarCircle,
  Card,
  CheckboxRow,
  ConfirmModalOverlay,
  DangerOutlineButton,
  InputField,
  KeyValueTable,
  ListRow,
  PrimaryButton,
  ScreenShell,
  SecondaryButton,
  SectionHeader,
  ToggleRow,
} from '../../components/ui';
import { useNav } from '../../navigation/NavigationContext';
import { COLORS, RADII, SHADOWS, SPACING } from '../../theme/tokens';
import { api, type ManagedUser, type Profile, type SystemSetting } from '../../services/api';

// 94. Cài đặt hệ thống
export const A94SystemSettingsScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  const [settings,setSettings]=useState<SystemSetting[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{let active=true;api.admin.settings().then(result=>{if(active)setSettings(result.items)}).catch(()=>{if(active)setError('Không tải được cài đặt hệ thống.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  const value=(key:string,defaultValue:boolean)=>{const stored=settings.find(item=>item.key===key)?.value;return typeof stored==='boolean'?stored:defaultValue};
  const save=async(key:string,next:boolean)=>{try{const updated=await api.admin.saveSetting(key,next);setSettings(current=>[...current.filter(item=>item.key!==key),updated]);showToast('Đã lưu cài đặt hệ thống')}catch{showToast('Không lưu được cài đặt hệ thống.')}};
  return (
    <ScreenShell title="Cài đặt hệ thống" showBack={false} isAdmin adminTab="system">
      {loading&&<Text>Đang tải cài đặt...</Text>}{!!error&&<Text>{error}</Text>}
      <Card>
        <ListRow
          icon="school-outline"
          title="Thông tin trường & học kỳ"
          onPress={() => showToast(String(settings.find(item=>item.key==='school.term')?.value||'Chưa cấu hình học kỳ'))}
        />
        <ListRow
          icon="sync-outline"
          iconColor={COLORS.warning}
          title="Đồng bộ SSO"
          onPress={() => navigate('a95_sso_sync')}
        />
        <ListRow
          icon="cloud-download-outline"
          iconColor={COLORS.success}
          title="Sao lưu & khôi phục"
          onPress={() => navigate('a96_backup_restore')}
        />
        <ListRow
          icon="people-outline"
          iconColor={COLORS.purple}
          title="Quản lý quản trị viên"
          onPress={() => navigate('a97_admins_list')}
        />
        <ListRow
          icon="shield-checkmark-outline"
          title="Chính sách bảo mật"
          onPress={() => navigate('a98_admin_profile')}
        />
      </Card>

      <Card>
        <ToggleRow icon="construct-outline" title="Chế độ bảo trì" value={value('maintenance_mode',false)} onValueChange={next=>void save('maintenance_mode',next)} />
        <ToggleRow icon="person-add-outline" iconColor={COLORS.warning} title="Cho phép đăng ký mới" value={value('registration_enabled',true)} onValueChange={next=>void save('registration_enabled',next)} />
      </Card>

      <Card>
        <ListRow
          icon="list-outline"
          title="Nhật ký hoạt động"
          onPress={() => navigate('a93_activity_logs')}
        />
        <ListRow
          icon="person-circle-outline"
          title="Hồ sơ quản trị"
          onPress={() => navigate('a98_admin_profile')}
        />
      </Card>
    </ScreenShell>
  );
};

// 95. Đồng bộ SSO
export const A95SsoSyncScreen: React.FC = () => {
  const { showToast } = useNav();
  const [host,setHost]=useState('');const [frequency,setFrequency]=useState('');const [lastRequested,setLastRequested]=useState('');const [syncTimetable,setSyncTimetable]=useState(true);const [syncStudents,setSyncStudents]=useState(true);const [loading,setLoading]=useState(true);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  useEffect(()=>{let active=true;api.admin.settings().then(result=>{if(active){setHost(String(result.items.find(item=>item.key==='sso.host')?.value||''));setFrequency(String(result.items.find(item=>item.key==='sso.frequency')?.value||''));setLastRequested(String(result.items.find(item=>item.key==='sso.last_requested_at')?.value||''));const st=result.items.find(i=>i.key==='sso.sync_timetable')?.value;if(typeof st==='boolean')setSyncTimetable(st);const ss=result.items.find(i=>i.key==='sso.sync_students')?.value;if(typeof ss==='boolean')setSyncStudents(ss)}}).catch(()=>{if(active)setError('Không tải được cấu hình SSO.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  // TODO: [ADVANCED - MOCKED] Replace recorded sync request with the real SSO adapter.
  const record=async()=>{try{setBusy(true);setError('');const now=new Date().toISOString();await Promise.all([api.admin.saveSetting('sso.host',host.trim()),api.admin.saveSetting('sso.frequency',frequency.trim()),api.admin.saveSetting('sso.sync_timetable',syncTimetable),api.admin.saveSetting('sso.sync_students',syncStudents),api.admin.saveSetting('sso.last_requested_at',now)]);setLastRequested(now);showToast('Đã lưu cấu hình & ghi nhận yêu cầu SSO.')}catch{setError('Không lưu được cấu hình SSO.')}finally{setBusy(false)}};
  return (
    <ScreenShell
      title="Đồng bộ SSO"
      isAdmin
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <SecondaryButton
            title="Kiểm tra kết nối"
            style={{ flex: 1 }}
            onPress={() => showToast('Chưa có adapter SSO để kiểm tra kết nối thật.')}
          />
          <PrimaryButton
            title={busy?'Đang ghi nhận...':'Đồng bộ ngay'}
            style={{ flex: 1 }}
            onPress={record}
          />
        </View>
      }
    >
      {loading&&<Text>Đang tải cấu hình SSO...</Text>}{!!error&&<Text>{error}</Text>}
      <Card tone="green">
        <ListRow
          icon="checkmark-circle-outline"
          iconColor={COLORS.success}
          title="Cấu hình SSO"
          subtitle={lastRequested?`Yêu cầu gần nhất: ${new Date(lastRequested).toLocaleString('vi-VN')}`:'Chưa có yêu cầu đồng bộ'}
          badge={{ label: 'Mock', tone: 'gray' }}
        />
      </Card>
      <InputField label="Máy chủ SSO" value={host} onChangeText={setHost} icon="server-outline" />
      <InputField label="Tần suất đồng bộ" value={frequency} onChangeText={setFrequency} icon="sync-outline" />
      <Card>
        <ToggleRow icon="calendar-outline" title="Đồng bộ thời khóa biểu" value={syncTimetable} onValueChange={setSyncTimetable} />
        <ToggleRow icon="people-outline" iconColor={COLORS.warning} title="Đồng bộ danh sách sinh viên" value={syncStudents} onValueChange={setSyncStudents} />
      </Card>
    </ScreenShell>
  );
};

// 96. Sao lưu & khôi phục
export const A96BackupRestoreScreen: React.FC = () => {
  const { showToast } = useNav();
  const [lastRequested,setLastRequested]=useState('');const [backupTime,setBackupTime]=useState('03:00');const [autoBackup,setAutoBackup]=useState(true);const [loading,setLoading]=useState(true);const [error,setError]=useState('');const [busy,setBusy]=useState(false);
  useEffect(()=>{let active=true;api.admin.settings().then(result=>{if(active){setLastRequested(String(result.items.find(item=>item.key==='backup.last_requested_at')?.value||''));const t=result.items.find(item=>item.key==='backup.schedule_time')?.value;if(typeof t==='string'&&t)setBackupTime(t);const a=result.items.find(item=>item.key==='backup.auto_enabled')?.value;if(typeof a==='boolean')setAutoBackup(a)}}).catch(()=>{if(active)setError('Không tải được trạng thái sao lưu.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  const requestBackup=async()=>{try{setBusy(true);const now=new Date().toISOString();await Promise.all([api.admin.saveSetting('backup.last_requested_at',now),api.admin.saveSetting('backup.schedule_time',backupTime.trim()||'03:00'),api.admin.saveSetting('backup.auto_enabled',autoBackup)]);setLastRequested(now);showToast('Đã lưu cấu hình và ghi nhận yêu cầu sao lưu.')}catch{setError('Không ghi được yêu cầu sao lưu.')}finally{setBusy(false)}};
  return (
    <ScreenShell
      title="Sao lưu & khôi phục"
      isAdmin
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <SecondaryButton
            title="Khôi phục"
            style={{ flex: 1 }}
            onPress={() => showToast('Khôi phục dữ liệu cần chạy trên hạ tầng PostgreSQL server.')}
          />
          <PrimaryButton
            title={busy?'Đang lưu...':'Lưu & Sao lưu'}
            icon="checkmark"
            style={{ flex: 1 }}
            onPress={requestBackup}
          />
        </View>
      }
    >
      {loading&&<Text>Đang tải trạng thái sao lưu...</Text>}{!!error&&<Text>{error}</Text>}
      <Card tone="green">
        <ListRow
          icon="cloud-done-outline"
          iconColor={COLORS.success}
          title="Yêu cầu sao lưu gần nhất"
          subtitle={lastRequested?new Date(lastRequested).toLocaleString('vi-VN'):'Chưa có yêu cầu'}
          badge={{ label: lastRequested?'Đã ghi nhận':'Chưa thực thi', tone: lastRequested?'blue':'gray' }}
        />
      </Card>
      <Card>
        <ToggleRow icon="time-outline" title="Sao lưu tự động hàng ngày" value={autoBackup} onValueChange={setAutoBackup} />
      </Card>
      <InputField label="Giờ sao lưu" value={backupTime} onChangeText={setBackupTime} icon="alarm-outline" />
      <SectionHeader title="Lịch sử sao lưu" />
      <Text>{lastRequested ? `Gần nhất: ${new Date(lastRequested).toLocaleString('vi-VN')} (lịch ${backupTime})` : 'Chưa có yêu cầu sao lưu nào.'}</Text>
    </ScreenShell>
  );
};

// 97. Quản trị viên
export const A97AdminsListScreen: React.FC = () => {
  const { navigate } = useNav();
  const [users,setUsers]=useState<ManagedUser[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{let active=true;api.admin.users().then(result=>{if(active)setUsers(result.items.filter(user=>user.roles.some(role=>role==='admin'||role==='super_admin')))}).catch(()=>{if(active)setError('Không tải được quản trị viên.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  return (
    <ScreenShell
      title="Quản trị viên"
      isAdmin
      footer={
        <PrimaryButton
          title="+ Thêm quản trị viên"
          onPress={() => navigate('a67_users_list')}
        />
      }
    >
      {loading&&<Text>Đang tải quản trị viên...</Text>}{!!error&&<Text>{error}</Text>}
      <Card>{users.map(user=><ListRow key={user.id} icon="shield-checkmark-outline" title={user.email} subtitle={user.roles.join(', ')} badge={{label:user.status==='active'?'Hoạt động':'Đã khóa',tone:user.status==='active'?'blue':'gray'}} onPress={()=>navigate('a67_users_list')}/>)}</Card>
    </ScreenShell>
  );
};

// 98. Hồ sơ quản trị
export const A98AdminProfileScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  const [profile,setProfile]=React.useState<Profile|null>(null);const [sessions,setSessions]=React.useState<{id:string;createdAt:string;expiresAt:string}[]>([]);const [showSessions,setShowSessions]=React.useState(false);const [error,setError]=React.useState('');
  React.useEffect(()=>{let active=true;Promise.all([api.profile.get().catch(()=>null),api.auth.sessions().catch(()=>({items:[]}))]).then(([p,s])=>{if(active){setProfile(p);setSessions(s.items)}}).catch(()=>{if(active)setError('Không tải được hồ sơ quản trị.')});return()=>{active=false}},[]);
  const revoke=async(id:string)=>{try{await api.auth.revokeSession(id);setSessions(cur=>cur.filter(s=>s.id!==id));showToast('Đã thu hồi phiên đăng nhập')}catch{showToast('Không thu hồi được phiên.')}};
  return (
    <ScreenShell title="Hồ sơ quản trị" isAdmin adminTab="system">
      {!!error&&<Text>{error}</Text>}
      <LinearGradient colors={['#155EEF', '#0B46C6']} style={styles.hero}>
        <AvatarCircle initials={profile?.displayName?.slice(0,2).toUpperCase()||'?'} size={56} color="rgba(255,255,255,0.22)" />
        <Text style={styles.heroName}>{profile?.displayName||'Quản trị viên'}</Text>
        <Text style={styles.heroSub}>Quản trị viên</Text>
      </LinearGradient>

      <KeyValueTable
        rows={[
          { label: 'Mã tài khoản', value: profile?.accountId||'—' },
          { label: 'Số điện thoại', value: profile?.phone||'—' },
          { label: 'Ngôn ngữ', value: profile?.locale||'—' },
        ]}
      />

      <Card>
        <ListRow
          icon="key-outline"
          iconColor={COLORS.success}
          title="Đổi mật khẩu"
          onPress={() => navigate('a99_admin_change_password')}
        />
        <ListRow
          icon="phone-portrait-outline"
          iconColor={COLORS.purple}
          title="Phiên đăng nhập đang hoạt động"
          subtitle={`${sessions.length} phiên đang mở`}
          onPress={() => setShowSessions((v) => !v)}
        />
        {showSessions && sessions.map((s) => (
          <ListRow
            key={s.id}
            icon="laptop-outline"
            title={`Phiên ${s.id.slice(0, 8)}`}
            subtitle={`Tạo lúc ${new Date(s.createdAt).toLocaleString('vi-VN')} · Chạm để thu hồi`}
            onPress={() => void revoke(s.id)}
          />
        ))}
        <ListRow
          icon="list-outline"
          title="Nhật ký của tôi"
          onPress={() => navigate('a93_activity_logs')}
        />
      </Card>

      <DangerOutlineButton
        title="Đăng xuất"
        icon="log-out-outline"
        onPress={() => navigate('a100_admin_logout_modal')}
      />
    </ScreenShell>
  );
};

// 99. Đổi mật khẩu Admin
export const A99AdminChangePasswordScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  const [current,setCurrent]=React.useState('');const [next,setNext]=React.useState('');const [confirm,setConfirm]=React.useState('');const [revokeOthers,setRevokeOthers]=React.useState(true);const [busy,setBusy]=React.useState(false);
  return (
    <ScreenShell
      title="Đổi mật khẩu"
      isAdmin
      footer={
        <PrimaryButton
          title={busy?'Đang cập nhật...':'Cập nhật mật khẩu'}
          icon="checkmark"
          onPress={async()=>{if(next!==confirm){showToast('Mật khẩu xác nhận không khớp');return}try{setBusy(true);await api.auth.changePassword(current,next);if(revokeOthers){const s=await api.auth.sessions().catch(()=>({items:[]}));await Promise.all(s.items.map(item=>api.auth.revokeSession(item.id).catch(()=>undefined)))}showToast('Đã cập nhật mật khẩu quản trị');goBack()}catch{showToast('Không thể đổi mật khẩu')}finally{setBusy(false)}}}
        />
      }
    >
      <InputField label="Mật khẩu hiện tại" value={current} onChangeText={setCurrent} icon="lock-closed-outline" secure />
      <InputField label="Mật khẩu mới" value={next} onChangeText={setNext} icon="lock-closed-outline" secure />
      <InputField label="Nhập lại mật khẩu mới" value={confirm} onChangeText={setConfirm} icon="lock-closed-outline" secure />
      <Card>
        <CheckboxRow label="Tối thiểu 12 ký tự" defaultChecked />
        <CheckboxRow label="Có chữ hoa, chữ số và ký tự đặc biệt" defaultChecked />
      </Card>
      <Card>
        <ToggleRow icon="shield-outline" title="Đăng xuất mọi thiết bị khác" value={revokeOthers} onValueChange={setRevokeOthers} />
      </Card>
    </ScreenShell>
  );
};

// 100. Modal Đăng xuất quản trị
export const A100AdminLogoutModalScreen: React.FC = () => {
  const { goBack, reset, showToast } = useNav();
  return (
    <ConfirmModalOverlay
      backdrop={<A98AdminProfileScreen />}
      icon="log-out-outline"
      title="Đăng xuất quản trị?"
      message="Phiên làm việc sẽ kết thúc trên thiết bị này. Thiết bị tin cậy vẫn được ghi nhớ."
      confirmLabel="Đăng xuất"
      onCancel={goBack}
      onConfirm={async()=>{try{await api.auth.logout()}catch{showToast('Máy chủ chưa xác nhận đăng xuất.')}finally{reset('a61_admin_login')}}}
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
