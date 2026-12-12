import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from '../../theme/themed-native';
import {
  Card,
  CheckboxRow,
  InputField,
  ListRow,
  MiniBarChart,
  PrimaryButton,
  ScreenShell,
  SecondaryButton,
  SectionHeader,
  SegmentedTabs,
  StatTile,
} from '../../components/ui';
import { useNav } from '../../navigation/NavigationContext';
import { COLORS, SPACING } from '../../theme/tokens';
import { api, type AuditRecord, type DocumentRecord, type FeedbackRecord, type ManagedUser, type StudyGroup } from '../../services/api';

// 61. Đăng nhập quản trị
export const A61AdminLoginScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [busy,setBusy]=useState(false);
  const login=async()=>{try{setBusy(true);const session=await api.auth.login(email,password);if(!session.account.roles.some(role=>role==='admin'||role==='super_admin')){await api.auth.logout();throw Error('forbidden')}showToast('Đăng nhập quản trị thành công');navigate('a64_admin_overview')}catch{showToast('Đăng nhập quản trị thất bại hoặc không đủ quyền.')}finally{setBusy(false)}};
  return (
    <ScreenShell
      title="Đăng nhập quản trị"
      subtitle="Dành cho cán bộ Phòng Đào tạo và quản trị hệ thống"
      isAdmin
      footer={
        <PrimaryButton
          title={busy?'Đang đăng nhập...':'Đăng nhập'}
          onPress={login}
        />
      }
    >
      <InputField label="Email quản trị" value={email} onChangeText={setEmail} icon="mail-outline" />
      <InputField label="Mật khẩu" value={password} onChangeText={setPassword} icon="lock-closed-outline" secure />
      <Card style={{ paddingVertical: 8 }}>
        <CheckboxRow label="Ghi nhớ thiết bị tin cậy" defaultChecked />
      </Card>
      <TouchableOpacity onPress={() => navigate('a63_admin_forgot')} style={{ marginTop: 4 }}>
        <Text style={{ fontSize: 13, fontWeight: '600', color: COLORS.primary }}>
          Quên mật khẩu quản trị?
        </Text>
      </TouchableOpacity>
    </ScreenShell>
  );
};

// 62. Xác thực 2 lớp (TOTP)
export const A62Admin2FAScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  const [enabled, setEnabled] = useState(false);
  const [secret, setSecret] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    api.auth.totpStatus().then((r) => { if (active) setEnabled(r.enabled); }).catch(() => undefined);
    return () => { active = false; };
  }, []);
  const verify = async () => {
    try {
      setBusy(true);
      if (enabled) {
        await api.auth.totpVerify(code.trim());
        showToast('Xác thực 2 lớp thành công');
        navigate('a64_admin_overview');
      } else if (secret) {
        await api.auth.totpEnable(code.trim());
        setEnabled(true); setSecret(''); setCode('');
        showToast('Đã kích hoạt 2FA thành công');
      } else {
        const res = await api.auth.totpSetup();
        setSecret(res.secret);
        showToast('Đã tạo khóa TOTP. Nhập mã 6 số để kích hoạt.');
      }
    } catch { showToast('Mã TOTP 6 số không đúng hoặc cần đăng nhập trước.'); }
    finally { setBusy(false); }
  };
  return (
    <ScreenShell
      title="Xác thực 2 lớp"
      isAdmin
      footer={
        <View style={{ gap: 10 }}>
          <PrimaryButton
            title={busy ? 'Đang xử lý...' : enabled ? 'Xác nhận mã TOTP' : secret ? 'Kích hoạt 2FA' : 'Thiết lập TOTP'}
            icon="checkmark"
            onPress={verify}
          />
          {enabled && (
            <SecondaryButton
              title="Tắt 2FA"
              onPress={async () => { try { await api.auth.totpDisable(); setEnabled(false); showToast('Đã tắt 2FA'); } catch { showToast('Không thể tắt 2FA'); } }}
            />
          )}
        </View>
      }
    >
      <Text style={styles.h1}>Nhập mã xác thực</Text>
      <Text style={styles.sub}>{enabled ? 'Nhập mã 6 số từ ứng dụng Authenticator để vào trang quản trị.' : 'Thiết lập khóa TOTP với Google Authenticator / Authy.'}</Text>
      {!!secret && (
        <Card tone="blue">
          <Text style={{ fontWeight: '700', color: COLORS.text }}>Khóa bí mật (Base32):</Text>
          <Text selectable style={{ marginTop: 4, color: COLORS.primary, fontWeight: '700' }}>{secret}</Text>
        </Card>
      )}
      {(enabled || !!secret) && (
        <InputField label="Mã TOTP 6 số" value={code} onChangeText={setCode} keyboardType="numeric" icon="key-outline" />
      )}
    </ScreenShell>
  );
};

// 63. Quên mật khẩu Admin
export const A63AdminForgotScreen: React.FC = () => {
  const { navigate, showToast,setAuthCode,setAuthEmail,setAuthPurpose } = useNav();
  const [email,setEmail]=useState('');const [busy,setBusy]=useState(false);
  return (
    <ScreenShell
      title="Quên mật khẩu"
      subtitle="Yêu cầu cấp lại mật khẩu cần Super Admin phê duyệt"
      isAdmin
      footer={
        <PrimaryButton
          title={busy?'Đang gửi...':'Gửi yêu cầu'}
          icon="send-outline"
          onPress={async()=>{try{setBusy(true);const result=await api.auth.requestReset(email);setAuthEmail(email);setAuthPurpose('reset');setAuthCode(result.code||'');showToast('Đã tiếp nhận yêu cầu đặt lại mật khẩu.');navigate('u21_verify_email')}catch{showToast('Không gửi được yêu cầu.')}finally{setBusy(false)}}}
        />
      }
    >
      <InputField label="Email quản trị" value={email} onChangeText={setEmail} icon="mail-outline" />
      <InputField
        label="Lý do"
        multiline
        defaultValue="Quên mật khẩu, cần cấp lại"
        icon="create-outline"
      />
    </ScreenShell>
  );
};

// 64. Tổng quan Admin
export const A64AdminOverviewScreen: React.FC = () => {
  const { navigate } = useNav();
  const [users,setUsers]=useState<ManagedUser[]>([]);const [groups,setGroups]=useState<StudyGroup[]>([]);const [docs,setDocs]=useState<DocumentRecord[]>([]);const [feedback,setFeedback]=useState<FeedbackRecord[]>([]);const [audit,setAudit]=useState<AuditRecord[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');const [now]=useState(()=>Date.now());
  useEffect(()=>{let active=true;Promise.all([api.admin.users(),api.groups.adminList(),api.documents.adminList(),api.feedback.adminList(),api.admin.audit()]).then(([u,g,d,f,a])=>{if(active){setUsers(u.items);setGroups(g.items);setDocs(d.items);setFeedback(f.items);setAudit(a.items)}}).catch(()=>{if(active)setError('Không tải được tổng quan quản trị.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  const pendingDocs=docs.filter(doc=>doc.moderationStatus==='pending').length;const newFeedback=feedback.filter(item=>item.status==='new').length;
  const recent=audit.filter(item=>now-new Date(item.createdAt).getTime()<86400000);
  const bars=Array.from({length:7},(_,index)=>{const date=new Date(now-(6-index)*86400000).toISOString().slice(0,10);return {label:date.slice(8),value:audit.filter(item=>item.createdAt.slice(0,10)===date).length*10}});
  return (
    <ScreenShell title="Tổng quan" showBack={false} isAdmin adminTab="overview">
      {loading&&<Text>Đang tải tổng quan...</Text>}{!!error&&<Text>{error}</Text>}
      <View style={styles.gridRow}>
        <StatTile value={String(users.length)} label="Người dùng" tone="blue" />
        <StatTile value={String(groups.length)} label="Nhóm học" tone="blue" />
        <StatTile value={String(docs.length)} label="Tài liệu" tone="blue" />
      </View>
      <View style={[styles.gridRow, { marginTop: 10, marginBottom: SPACING.md }]}>
        <StatTile value={String(recent.length)} label="Hoạt động hôm nay" tone="green" />
        <StatTile value={String(pendingDocs)} label="Chờ duyệt" tone="amber" />
        <StatTile value={String(newFeedback)} label="Phản hồi mới" tone="blue" />
      </View>

      <Card onPress={() => navigate('a65_admin_analytics')}>
        <View style={[styles.rowBetween, { marginBottom: 10 }]}>
          <Text style={styles.cardTitle}>Sự kiện audit 7 ngày (tối đa 100 bản ghi)</Text>
          <Text style={{ fontSize: 12.5, fontWeight: '600', color: COLORS.primary }}>Chi tiết →</Text>
        </View>
        <MiniBarChart
          bars={bars}
        />
      </Card>

      <SectionHeader title="Cần xử lý" />
      <Card tone="amber" onPress={() => navigate('a86_moderate_docs')}>
        <ListRow
          icon="document-text-outline"
          iconColor={COLORS.warning}
          title="Tài liệu chờ kiểm duyệt"
          subtitle={`${pendingDocs} tài liệu chờ duyệt`}
          badge={{ label: String(pendingDocs), tone: 'amber' }}
          onPress={() => navigate('a86_moderate_docs')}
        />
      </Card>
      <Card tone="blue" onPress={() => navigate('a91_feedback_reports')}>
        <ListRow
          icon="chatbox-ellipses-outline"
          title="Phản hồi chưa xử lý"
          subtitle={`${newFeedback} phản hồi mới`}
          badge={{ label: String(newFeedback), tone: 'blue' }}
          onPress={() => navigate('a91_feedback_reports')}
        />
      </Card>
    </ScreenShell>
  );
};

// 65. Báo cáo thống kê
export const A65AdminAnalyticsScreen: React.FC = () => {
  const { navigate } = useNav();
  const [range, setRange] = useState('30 ngày');
  const [users,setUsers]=useState<ManagedUser[]>([]);const [audit,setAudit]=useState<AuditRecord[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');const [now]=useState(()=>Date.now());
  useEffect(()=>{let active=true;Promise.all([api.admin.users(),api.admin.audit()]).then(([u,a])=>{if(active){setUsers(u.items);setAudit(a.items)}}).catch(()=>{if(active)setError('Không tải được dữ liệu thống kê.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  const days=range==='7 ngày'?7:range==='30 ngày'?30:180;
  const events=audit.filter(item=>now-new Date(item.createdAt).getTime()<days*86400000);
  const bars=Array.from({length:7},(_,index)=>({label:index===6?'CN':`T${index+2}`,value:events.filter(item=>(new Date(item.createdAt).getDay()+6)%7===index).length*10}));
  return (
    <ScreenShell title="Báo cáo thống kê" isAdmin adminTab="overview">
      <SegmentedTabs items={['7 ngày', '30 ngày', 'Học kỳ']} active={range} onChange={setRange} />
      {loading&&<Text>Đang tải thống kê...</Text>}{!!error&&<Text>{error}</Text>}

      <View style={styles.gridRow}>
        <StatTile value={String(users.length)} label="Người dùng" tone="blue" />
        <StatTile value={String(events.length)} label="Sự kiện ghi nhận" tone="green" />
      </View>

      <Card style={{ marginTop: SPACING.md }}>
        <Text style={[styles.cardTitle, { marginBottom: 10 }]}>Sự kiện audit trong khoảng đã chọn</Text>
        <MiniBarChart bars={bars} />
      </Card>

      <Card>
        <Text style={[styles.cardTitle, { marginBottom: 12 }]}>Tỷ lệ hoàn thành việc theo khoa</Text>
        <Text>Chưa có dữ liệu khoa và việc nhóm theo khoa trên backend.</Text>
      </Card>

      <SecondaryButton
        title="Xuất báo cáo"
        icon="download-outline"
        onPress={() => navigate('a66_admin_export')}
      />
    </ScreenShell>
  );
};

// 66. Xuất báo cáo
export const A66AdminExportScreen: React.FC = () => {
  const { showToast } = useNav();
  const [kind, setKind] = useState('Người dùng');
  const [fmt, setFmt] = useState('CSV');
  const [preview,setPreview]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  const generate=async()=>{if(fmt!=='CSV'){setError('PDF và Excel cần adapter xuất tệp; chọn CSV để xem dữ liệu thật.');return}try{setBusy(true);setError('');let rows:string[][]=[];if(kind==='Người dùng'){const result=await api.admin.users();rows=[['id','email','status','roles'],...result.items.map(item=>[item.id,item.email,item.status,item.roles.join('|')])]}else if(kind==='Nhóm'){const result=await api.groups.adminList();rows=[['id','name','memberCount'],...result.items.map(item=>[item.id,item.name,String(item.memberCount)])]}else{const result=await api.documents.adminList();rows=[['id','title','mimeType'],...result.items.map(item=>[item.id,item.title,item.mimeType])]}setPreview(rows.map(row=>row.map(value=>`"${value.replaceAll('"','""')}"`).join(',')).join('\n'));showToast('Đã tạo bản xem trước CSV từ API')}catch{setError('Không lấy được dữ liệu báo cáo.')}finally{setBusy(false)}};
  return (
    <ScreenShell
      title="Xuất báo cáo"
      isAdmin
      footer={
        <PrimaryButton
          title={busy?'Đang tạo...':'Tạo bản CSV'}
          icon="download-outline"
          onPress={generate}
        />
      }
    >
      <SectionHeader title="Loại báo cáo" />
      <SegmentedTabs items={['Người dùng', 'Nhóm', 'Tài liệu']} active={kind} onChange={setKind} />
      {!!error&&<Text>{error}</Text>}
      <SectionHeader title="Định dạng" />
      <SegmentedTabs items={['PDF', 'Excel', 'CSV']} active={fmt} onChange={setFmt} />
      <Card>
        <CheckboxRow label="Bao gồm biểu đồ" defaultChecked />
        <CheckboxRow label="Ẩn thông tin cá nhân" defaultChecked />
      </Card>
      {!!preview&&<Card><Text selectable>{preview}</Text></Card>}
      <Text>CSV hiển thị để sao chép. Lưu tệp PDF/Excel và gửi email cần adapter riêng.</Text>
    </ScreenShell>
  );
};

const styles = StyleSheet.create({
  h1: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  sub: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 4 },
  gridRow: { flexDirection: 'row', gap: 10 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { fontSize: 14.5, fontWeight: '700', color: COLORS.text },
});
