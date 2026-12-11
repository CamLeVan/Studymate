import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View , Ionicons , LinearGradient } from '../../theme/themed-native';
import {
  AvatarCircle,
  Card,
  ConfirmModalOverlay,
  DangerOutlineButton,
  InputField,
  KeyValueTable,
  ListRow,
  PillBadge,
  PrimaryButton,
  ScreenShell,
  SecondaryButton,
  SectionHeader,
  SegmentedTabs,
  SelectField,
} from '../../components/ui';
import { useNav } from '../../navigation/NavigationContext';
import { COLORS, RADII, SHADOWS, SPACING } from '../../theme/tokens';
import { api, type ManagedUser } from '../../services/api';

// 67. Quản lý người dùng
export const A67UsersListScreen: React.FC = () => {
  const { navigate,setSelectedUserId,userStatusFilter } = useNav();
  const [tab, setTab] = useState('Tất cả');
  const [query,setQuery]=useState('');const [users,setUsers]=useState<ManagedUser[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{let active=true;api.admin.users().then(result=>{if(active)setUsers(result.items)}).catch(()=>{if(active)setError('Không tải được người dùng.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  const visible=users.filter(user=>(tab==='Tất cả'||(tab==='Sinh viên'&&user.roles.includes('student'))||(tab==='Giảng viên'&&user.roles.includes('lecturer'))||(tab==='Admin'&&user.roles.some(role=>role==='admin'||role==='super_admin')))&&(userStatusFilter==='all'||user.status===userStatusFilter)&&user.email.toLowerCase().includes(query.toLowerCase()));

  return (
    <ScreenShell
      title="Quản lý người dùng"
      showBack={false}
      isAdmin
      adminTab="users"
      rightElement={
        <TouchableOpacity onPress={() => navigate('a73_filter_users')} style={styles.iconBtn}>
          <Ionicons name="filter-outline" size={19} color={COLORS.primary} />
        </TouchableOpacity>
      }
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <SecondaryButton
            title="Nhập CSV"
            icon="cloud-upload-outline"
            style={{ flex: 1 }}
            onPress={() => navigate('a70_import_users')}
          />
          <PrimaryButton
            title="+ Thêm người dùng"
            style={{ flex: 2 }}
            onPress={() => {setSelectedUserId('');navigate('a69_add_user')}}
          />
        </View>
      }
    >
      <InputField placeholder="Tìm theo email..." icon="search-outline" value={query} onChangeText={setQuery} />
      <SegmentedTabs items={['Tất cả', 'Sinh viên', 'Giảng viên', 'Admin']} active={tab} onChange={setTab} />
      {loading&&<Text>Đang tải người dùng...</Text>}{!!error&&<Text>{error}</Text>}
      <Card>
        {visible.map((u) => (
          <ListRow
            key={u.id}
            icon="person-outline"
            title={u.email}
            subtitle={u.roles.join(', ')}
            badge={{ label: u.status==='active'?'Hoạt động':'Đã khóa', tone: u.status==='active'?'green':'red' }}
            onPress={() => {setSelectedUserId(u.id);navigate('a68_user_detail')}}
          />
        ))}
      </Card>
    </ScreenShell>
  );
};

// 68. Chi tiết người dùng
export const A68UserDetailScreen: React.FC = () => {
  const { navigate,selectedUserId } = useNav();
  const [user,setUser]=useState<ManagedUser|null>(null);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{if(!selectedUserId)return;let active=true;api.admin.user(selectedUserId).then(result=>{if(active)setUser(result)}).catch(()=>{if(active)setError('Không tải được tài khoản.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[selectedUserId]);
  return (
    <ScreenShell
      title="Chi tiết người dùng"
      isAdmin
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <DangerOutlineButton
            title="Khóa tài khoản"
            style={{ flex: 1 }}
            onPress={() => navigate('a72_lock_user_modal')}
          />
          <PrimaryButton
            title="Chỉnh sửa"
            style={{ flex: 1 }}
            onPress={() => navigate('a69_add_user')}
          />
        </View>
      }
    >
      {loading&&!!selectedUserId&&<Text>Đang tải tài khoản...</Text>}{!selectedUserId&&<Text>Chưa chọn tài khoản.</Text>}{!!error&&<Text>{error}</Text>}
      <LinearGradient colors={['#155EEF', '#0B46C6']} style={styles.hero}>
        <AvatarCircle initials={user?.email?.slice(0,2).toUpperCase()||'?'} size={54} color="rgba(255,255,255,0.22)" />
        <Text style={styles.heroName}>{user?.email||'Tài khoản'}</Text>
        <Text style={styles.heroSub}>{user?.roles.join(', ')||'—'}</Text>
        <View style={{ marginTop: 8 }}>
          <PillBadge label={user?.status==='active'?'Hoạt động':'Đã khóa'} tone={user?.status==='active'?'green':'red'} />
        </View>
      </LinearGradient>

      <KeyValueTable
        rows={[
          { label: 'Email', value: user?.email||'—' },
          { label: 'Mã tài khoản', value: user?.id||'—' },
          { label: 'Vai trò', value: user?.roles.join(', ')||'—' },
          { label: 'Trạng thái', value: user?.status||'—' },
        ]}
      />

      <SecondaryButton
        title="Phân quyền & vai trò"
        icon="shield-checkmark-outline"
        onPress={() => navigate('a71_roles_permissions')}
      />
    </ScreenShell>
  );
};

// 69. Thêm người dùng
export const A69AddUserScreen: React.FC = () => {
  const { goBack, showToast,selectedUserId } = useNav();
  const [role, setRole] = useState('Sinh viên');
  const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [status,setStatus]=useState<ManagedUser['status']>('active');const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  useEffect(()=>{if(!selectedUserId)return;let active=true;api.admin.user(selectedUserId).then(user=>{if(active){setEmail(user.email);setStatus(user.status);setRole(user.roles.includes('super_admin')?'Super Admin':user.roles.includes('admin')?'Admin':user.roles.includes('lecturer')?'Giảng viên':'Sinh viên')}}).catch(()=>{if(active)setError('Không tải được tài khoản để sửa.')});return()=>{active=false}},[selectedUserId]);
  const save=async()=>{const roles:ManagedUser['roles']=[role==='Super Admin'?'super_admin':role==='Admin'?'admin':role==='Giảng viên'?'lecturer':'student'];try{setBusy(true);setError('');if(selectedUserId)await api.admin.updateUser(selectedUserId,{status,roles});else await api.admin.createUser({email:email.trim(),password,status,roles});showToast('Đã lưu tài khoản');goBack()}catch{setError('Không lưu được tài khoản. Kiểm tra dữ liệu hoặc quyền Super Admin.')}finally{setBusy(false)}};
  return (
    <ScreenShell
      title="Thêm người dùng"
      isAdmin
      footer={
        <PrimaryButton
          title={busy?'Đang lưu...':'Lưu người dùng'}
          icon="checkmark"
          onPress={save}
        />
      }
    >
      {!!error&&<Text>{error}</Text>}
      <InputField label="Email" value={email} onChangeText={setEmail} icon="mail-outline" />
      {!selectedUserId&&<InputField label="Mật khẩu ban đầu (tối thiểu 12 ký tự)" value={password} onChangeText={setPassword} icon="key-outline" secure />}
      <Text style={styles.label}>Vai trò</Text>
      <SegmentedTabs items={['Sinh viên', 'Giảng viên', 'Admin', 'Super Admin']} active={role} onChange={setRole} />
      <SegmentedTabs items={['active', 'locked', 'pending_verification']} active={status} onChange={value=>setStatus(value as ManagedUser['status'])} />
      <Text>Hồ sơ cá nhân được quản lý tại màn thông tin người dùng sau khi tạo tài khoản.</Text>
    </ScreenShell>
  );
};

// 70. Nhập danh sách CSV
export const A70ImportUsersScreen: React.FC = () => {
  const { showToast } = useNav();
  const [csv,setCsv]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [result,setResult]=useState('');
  const rows=csv.trim().split(/\r?\n/).filter(Boolean).filter((line,index)=>!(index===0&&line.toLowerCase().startsWith('email,')));
  const importRows=async()=>{if(rows.length===0){setError('Dán dữ liệu CSV trước khi nhập.');return}try{setBusy(true);setError('');let saved=0;let failed=0;for(const line of rows){const [email,password,roleText]=line.split(',').map(value=>value.trim());const role=(roleText||'student') as ManagedUser['roles'][number];if(!email||!password||!['student','lecturer','admin','super_admin'].includes(role)){failed++;continue}try{await api.admin.createUser({email,password,status:'active',roles:[role]});saved++}catch{failed++}}setResult(`Đã tạo ${saved} tài khoản; ${failed} dòng lỗi.`);showToast(`Đã xử lý ${rows.length} dòng`)}finally{setBusy(false)}};
  return (
    <ScreenShell
      title="Nhập danh sách"
      isAdmin
      footer={
        <PrimaryButton
          title={busy?'Đang nhập...':`Nhập ${rows.length} dòng`}
          onPress={importRows}
        />
      }
    >
      <Text>Nhập CSV dạng email,password,role. Quyền admin cần tài khoản Super Admin. Mật khẩu phải có ít nhất 12 ký tự.</Text>
      <InputField label="Dữ liệu CSV" multiline value={csv} onChangeText={setCsv} placeholder="email,password,role" />
      {!!error&&<Text>{error}</Text>}{!!result&&<Card><Text>{result}</Text></Card>}
    </ScreenShell>
  );
};

// 71. Phân quyền & vai trò
export const A71RolesPermissionsScreen: React.FC = () => {
  const { goBack, showToast,selectedUserId } = useNav();
  const [role, setRole] = useState('Sinh viên');
  const [user,setUser]=useState<ManagedUser|null>(null);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  useEffect(()=>{if(!selectedUserId)return;let active=true;api.admin.user(selectedUserId).then(result=>{if(active){setUser(result);setRole(result.roles.includes('super_admin')?'Super Admin':result.roles.includes('admin')?'Admin':result.roles.includes('lecturer')?'Giảng viên':'Sinh viên')}}).catch(()=>{if(active)setError('Không tải được phân quyền.')});return()=>{active=false}},[selectedUserId]);
  const save=async()=>{if(!user)return;const roles:ManagedUser['roles']=[role==='Super Admin'?'super_admin':role==='Admin'?'admin':role==='Giảng viên'?'lecturer':'student'];try{setBusy(true);await api.admin.updateUser(user.id,{status:user.status,roles});showToast('Đã lưu vai trò');goBack()}catch{setError('Không lưu được vai trò hoặc thiếu quyền Super Admin.')}finally{setBusy(false)}};
  return (
    <ScreenShell
      title="Phân quyền & vai trò"
      isAdmin
      footer={
        <PrimaryButton
          title={busy?'Đang lưu...':'Lưu phân quyền'}
          icon="checkmark"
          onPress={save}
        />
      }
    >
      {!!error&&<Text>{error}</Text>}
      <Text>{user?.email||'Chưa chọn tài khoản'}</Text>
      <SegmentedTabs items={['Sinh viên', 'Giảng viên', 'Admin', 'Super Admin']} active={role} onChange={setRole} />
      <Card><Text>Quyền truy cập được áp dụng theo vai trò ở backend. Quyền chi tiết từng thao tác chưa có contract riêng.</Text></Card>
    </ScreenShell>
  );
};

// 72. Modal Khóa tài khoản
export const A72LockUserModalScreen: React.FC = () => {
  const { goBack, navigate, showToast,selectedUserId } = useNav();
  const [user,setUser]=useState<ManagedUser|null>(null);
  useEffect(()=>{if(!selectedUserId)return;let active=true;api.admin.user(selectedUserId).then(result=>{if(active)setUser(result)}).catch(()=>showToast('Không tải được tài khoản.'));return()=>{active=false}},[selectedUserId,showToast]);
  return (
    <ConfirmModalOverlay
      backdrop={<A68UserDetailScreen />}
      icon="lock-closed-outline"
      title="Khóa tài khoản?"
      message={`${user?.email||'Tài khoản này'} sẽ không đăng nhập được cho tới khi được mở khóa.`}
      confirmLabel="Khóa"
      onCancel={goBack}
      onConfirm={async()=>{if(!user)return;try{await api.admin.updateUser(user.id,{status:'locked',roles:user.roles});showToast('Đã khóa tài khoản');navigate('a67_users_list')}catch{showToast('Không khóa được tài khoản.')}}}
    />
  );
};

// 73. Lọc người dùng
export const A73FilterUsersScreen: React.FC = () => {
  const { goBack, showToast,setUserStatusFilter } = useNav();
  const [status, setStatus] = useState('Tất cả');
  return (
    <ScreenShell
      title="Lọc người dùng"
      isAdmin
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <SecondaryButton
            title="Đặt lại"
            style={{ flex: 1 }}
            onPress={() => {setStatus('Tất cả');setUserStatusFilter('all');showToast('Đã đặt lại bộ lọc')}}
          />
          <PrimaryButton
            title="Áp dụng"
            style={{ flex: 1 }}
            onPress={() => {
              setUserStatusFilter(status==='Hoạt động'?'active':status==='Đã khóa'?'locked':'all');showToast('Đã áp dụng bộ lọc');
              goBack();
            }}
          />
        </View>
      }
    >
      <SectionHeader title="Vai trò" />
      <Card><Text>Lọc theo vai trò tại các tab trên màn danh sách người dùng.</Text></Card>
      <SectionHeader title="Trạng thái" />
      <SegmentedTabs items={['Tất cả', 'Hoạt động', 'Đã khóa']} active={status} onChange={setStatus} />
      <SelectField label="Khoa" value="Chưa hỗ trợ lọc theo khoa" icon="business-outline" />
      <SelectField label="Khóa" value="Chưa hỗ trợ lọc theo khóa" icon="ribbon-outline" />
    </ScreenShell>
  );
};

const styles = StyleSheet.create({
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: {
    borderRadius: RADII.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.md,
    ...SHADOWS.hero,
  },
  heroName: { fontSize: 18, fontWeight: '800', color: '#FFFFFF', marginTop: 10 },
  heroSub: { fontSize: 12.5, color: 'rgba(255,255,255,0.86)', marginTop: 2 },
  label: { fontSize: 12.5, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 6 },
  dropzone: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.primary,
    borderRadius: RADII.md,
    backgroundColor: COLORS.primarySoft,
    paddingVertical: 22,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  dropzoneText: { fontSize: 13.5, fontWeight: '600', color: COLORS.primary, marginTop: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  sub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
});
