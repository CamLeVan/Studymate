import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View , Ionicons } from '../../theme/themed-native';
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
  ScreenShell,
  SecondaryButton,
  SegmentedTabs,
  StatTile,
  ToggleRow,
} from '../../components/ui';
import { useNav } from '../../navigation/NavigationContext';
import { COLORS, RADII, SPACING } from '../../theme/tokens';
import { U10GroupsListScreen } from './CoreScreens';
import { api, type GroupMember, type GroupPost, type StudyGroup } from '../../services/api';

// 31. Tạo nhóm mới
export const U31CreateGroupScreen: React.FC = () => {
  const { navigate, showToast,setSelectedGroupId } = useNav();
  const [joinRule, setJoinRule] = useState('Cần duyệt');
  const [name,setName]=useState('');const [description,setDescription]=useState('');const [dueDate,setDueDate]=useState('');const [busy,setBusy]=useState(false);
  return (
    <ScreenShell
      title="Tạo nhóm mới"
      footer={
        <PrimaryButton
          title={busy?'Đang tạo...':'Tạo nhóm'}
          onPress={async()=>{try{setBusy(true);const parsedDue=dueDate.trim()?new Date(dueDate.trim()):undefined;const group=await api.groups.create({name,description,dueAt:parsedDue&&!Number.isNaN(parsedDue.getTime())?parsedDue.toISOString():undefined,requireApproval:joinRule==='Cần duyệt'});setSelectedGroupId(group.id);showToast('Đã tạo nhóm mới');navigate('u32_invite_members')}catch{showToast('Không tạo được nhóm. Kiểm tra tên nhóm.')}finally{setBusy(false)}}}
        />
      }
    >
      <InputField label="Tên nhóm" value={name} onChangeText={setName} icon="people-outline" />
      <InputField label="Hạn chính (YYYY-MM-DD)" value={dueDate} onChangeText={setDueDate} placeholder="2026-12-30" icon="calendar-outline" />
      <InputField
        label="Mô tả"
        multiline
        value={description}
        onChangeText={setDescription}
      />
      <Text style={styles.label}>Quyền tham gia</Text>
      <SegmentedTabs items={['Cần duyệt', 'Mở cho mọi người']} active={joinRule} onChange={setJoinRule} />
    </ScreenShell>
  );
};

// 32. Mời thành viên
export const U32InviteMembersScreen: React.FC = () => {
  const { showToast,selectedGroupId } = useNav();
  const [group,setGroup]=useState<StudyGroup|null>(null);const [error,setError]=useState('');
  const [email,setEmail]=useState('');const [busy,setBusy]=useState(false);const [invitationStatus,setInvitationStatus]=useState('');
  useEffect(()=>{if(!selectedGroupId)return;let active=true;api.groups.get(selectedGroupId).then(result=>{if(active)setGroup(result)}).catch(()=>{if(active)setError('Không tải được mã nhóm.')});return()=>{active=false}},[selectedGroupId]);
  return (
    <ScreenShell
      title="Mời thành viên"
      footer={
        <PrimaryButton
          title={busy?'Đang ghi nhận...':'Gửi lời mời'}
          icon="send-outline"
          onPress={async()=>{if(!selectedGroupId||busy)return;try{setBusy(true);setError('');const invitation=await api.groups.invite(selectedGroupId,email.trim());setInvitationStatus(`Đã ghi nhận lời mời ${invitation.email} (${invitation.status}). Hãy chia sẻ mã nhóm qua kênh liên lạc của bạn.`);setEmail('');showToast('Đã ghi nhận lời mời')}catch{setError('Không ghi nhận được lời mời. Kiểm tra địa chỉ email và quyền thành viên.')}finally{setBusy(false)}}}
        />
      }
    >
      {!!error&&<Text>{error}</Text>}
      {!!invitationStatus&&<Text>{invitationStatus}</Text>}
      <IllustrationCard icon="qr-code-outline" title={`Mã nhóm ${group?.inviteCode||'Đang tải...'}`} />

      <Card tone="amber">
        <View style={styles.rowBetween}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Ionicons name="people-outline" size={20} color={COLORS.warning} />
            <View>
              <Text style={styles.rowTitle}>Mã nhóm</Text>
              <Text style={styles.rowSub}>{group?.inviteCode||'Đang tải...'}</Text>
            </View>
          </View>
          <TouchableOpacity onPress={() => showToast(group?.inviteCode||'Chưa có mã nhóm')}>
            <PillBadge label="Sao chép" tone="blue" />
          </TouchableOpacity>
        </View>
      </Card>

      <SecondaryButton
        title="Chia sẻ liên kết mời"
        icon="share-social-outline"
        style={{ marginBottom: SPACING.md }}
        onPress={() => showToast(group?.inviteCode||'Chưa có mã nhóm')}
      />

      <InputField label="Mời qua email" placeholder="email@example.com" icon="mail-outline" value={email} onChangeText={setEmail} />
    </ScreenShell>
  );
};

// 33. Cài đặt nhóm
export const U33GroupSettingsScreen: React.FC = () => {
  const { navigate, showToast,selectedGroupId } = useNav();
  const [group,setGroup]=useState<StudyGroup|null>(null);const [members,setMembers]=useState<GroupMember[]>([]);const [showTransfer,setShowTransfer]=useState(false);const [name,setName]=useState('');const [description,setDescription]=useState('');const [requireApproval,setRequireApproval]=useState(false);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  useEffect(()=>{if(!selectedGroupId)return;let active=true;Promise.all([api.groups.get(selectedGroupId),api.groups.members(selectedGroupId)]).then(([result,m])=>{if(active){setGroup(result);setName(result.name);setDescription(result.description);setRequireApproval(Boolean(result.requireApproval));setMembers(m.items)}}).catch(()=>{if(active)setError('Không tải được nhóm.')});return()=>{active=false}},[selectedGroupId]);
  const transferTo=async(member:GroupMember)=>{if(!group||busy)return;try{setBusy(true);await api.groups.transferOwner(group.id,member.accountId);showToast(`Đã chuyển quyền trưởng nhóm cho ${member.displayName}`);setShowTransfer(false);const [updated,m]=await Promise.all([api.groups.get(group.id),api.groups.members(group.id)]);setGroup(updated);setMembers(m.items)}catch{showToast('Không thể chuyển quyền trưởng nhóm.')}finally{setBusy(false)}};
  const candidates=members.filter(m=>m.role!=='owner');
  return (
    <ScreenShell
      title="Cài đặt nhóm"
      footer={
        <View style={{ gap: 10 }}>
          <PrimaryButton
            title={busy?'Đang lưu...':'Lưu thay đổi'}
            icon="checkmark"
            onPress={async()=>{if(!group)return;try{setBusy(true);await api.groups.update(group.id,{name,description,requireApproval});showToast('Đã lưu cài đặt nhóm')}catch{showToast('Không lưu được nhóm hoặc bạn không có quyền.')}finally{setBusy(false)}}}
          />
          <DangerOutlineButton
            title="Rời nhóm"
            onPress={() => navigate('u37_leave_group_modal')}
          />
        </View>
      }
    >
      {!!error&&<Text>{error}</Text>}
      <InputField label="Tên nhóm" value={name} onChangeText={setName} icon="people-outline" />
      <InputField label="Mô tả" value={description} onChangeText={setDescription} icon="calendar-outline" />
      <Card>
        <ToggleRow icon="notifications-outline" title="Thông báo nhóm" defaultValue />
        <ToggleRow
          icon="person-add-outline"
          iconColor={COLORS.warning}
          title="Yêu cầu duyệt thành viên mới"
          value={requireApproval}
          onValueChange={setRequireApproval}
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
          subtitle={group?.role==='owner'?(candidates.length?`Chọn trong ${candidates.length} thành viên`:'Chưa có thành viên khác trong nhóm'):'Chỉ trưởng nhóm hiện tại mới được chuyển'}
          onPress={() => {
            if (group?.role !== 'owner') { showToast('Chỉ trưởng nhóm hiện tại mới được chuyển quyền'); return; }
            if (candidates.length === 0) { showToast('Cần ít nhất 1 thành viên khác để chuyển quyền'); return; }
            setShowTransfer((prev) => !prev);
          }}
        />
        {showTransfer && candidates.map((m) => (
          <ListRow
            key={m.accountId}
            icon="person-outline"
            title={m.displayName}
            subtitle="Chạm để chuyển quyền trưởng nhóm"
            onPress={() => void transferTo(m)}
          />
        ))}
      </Card>
    </ScreenShell>
  );
};

// 34. Hoạt động nhóm
export const U34GroupActivityScreen: React.FC = () => {
  const { selectedGroupId,showToast } = useNav();
  const [tab, setTab] = useState('Tất cả');
  const [activities,setActivities]=useState<GroupPost[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  const [draft,setDraft]=useState('');const [busy,setBusy]=useState(false);
  useEffect(()=>{if(!selectedGroupId)return;let active=true;api.groups.posts(selectedGroupId).then(result=>{if(active)setActivities(result.items)}).catch(()=>{if(active)setError('Không tải được hoạt động nhóm.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[selectedGroupId]);
  const add=async()=>{if(!selectedGroupId||!draft.trim()||busy)return;try{setBusy(true);const post=await api.groups.createPost(selectedGroupId,'activity',draft.trim());setActivities(current=>[post,...current]);setDraft('');showToast('Đã ghi hoạt động nhóm')}catch{setError('Không lưu được hoạt động nhóm.')}finally{setBusy(false)}};

  return (
    <ScreenShell title="Hoạt động nhóm" userTab="groups" footer={<View><InputField placeholder="Ghi hoạt động nhóm..." value={draft} onChangeText={setDraft} /><PrimaryButton title={busy?'Đang lưu...':'Ghi hoạt động'} onPress={add}/></View>}>
      <SegmentedTabs items={['Tất cả', 'Công việc', 'Hoạt động']} active={tab} onChange={setTab} />
      {!selectedGroupId&&<Text>Chưa chọn nhóm.</Text>}{loading&&!!selectedGroupId&&<Text>Đang tải hoạt động...</Text>}{!!error&&<Text>{error}</Text>}
      {activities.filter(item=>tab==='Tất cả'||(tab==='Công việc'&&item.kind==='task')||(tab==='Hoạt động'&&item.kind==='activity')).map((a) => (
        <Card key={a.id}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={styles.actIcon}>
              <Ionicons name="chatbubble-outline" size={18} color={COLORS.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{a.body}</Text>
              <Text style={styles.rowSub}>{new Date(a.createdAt).toLocaleString('vi-VN')}{a.kind==='task'?` · ${a.taskStatus||'todo'}`:''}</Text>
            </View>
          </View>
        </Card>
      ))}
    </ScreenShell>
  );
};

// 35. Chat nhóm SM-892
export const U35GroupChatScreen: React.FC = () => {
  const { selectedGroupId,showToast } = useNav();
  const [draft, setDraft] = useState('');
  const [messages,setMessages]=useState<GroupPost[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');const [busy,setBusy]=useState(false);
  useEffect(()=>{if(!selectedGroupId)return;let active=true;api.groups.posts(selectedGroupId).then(result=>{if(active)setMessages(result.items.filter(item=>item.kind==='chat'))}).catch(()=>{if(active)setError('Không tải được tin nhắn.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[selectedGroupId]);
  const send=async()=>{if(!selectedGroupId||!draft.trim())return;try{setBusy(true);const message=await api.groups.createPost(selectedGroupId,'chat',draft);setMessages(previous=>[...previous,message]);setDraft('')}catch{showToast('Không gửi được tin nhắn.')}finally{setBusy(false)}};

  return (
    <ScreenShell
      title="Chat nhóm"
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
            onPress={send}
            style={styles.chatSendBtn}
          >
            <Ionicons name="send" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      }
    >
      {!selectedGroupId&&<Text>Chưa chọn nhóm.</Text>}{loading&&!!selectedGroupId&&<Text>Đang tải tin nhắn...</Text>}{!!error&&<Text>{error}</Text>}{busy&&<Text>Đang gửi...</Text>}
      {messages.map((msg) => (
        <View key={msg.id} style={styles.msgWrap}>
          <Text style={styles.msgSender}>{msg.authorId}</Text>
          <View style={[styles.msgBubble, styles.msgBubbleOther]}>
            <Text style={styles.msgText}>{msg.body}</Text>
          </View>
        </View>
      ))}
    </ScreenShell>
  );
};

// 36. Báo cáo tiến độ
export const U36ProgressReportScreen: React.FC = () => {
  const { selectedGroupId } = useNav();
  const [tab, setTab] = useState('Tuần');
  const [posts,setPosts]=useState<GroupPost[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{if(!selectedGroupId)return;let active=true;api.groups.posts(selectedGroupId).then(result=>{if(active)setPosts(result.items)}).catch(()=>{if(active)setError('Không tải được tiến độ nhóm.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[selectedGroupId]);
  const [now]=useState(()=>Date.now());const days=tab==='Tuần'?7:30;
  const visible=posts.filter(post=>now-new Date(post.createdAt).getTime()<=days*86400000);
  const tasks=visible.filter(post=>post.kind==='task');
  const counts=Array.from({length:7},(_,index)=>visible.filter(post=>(new Date(post.createdAt).getDay()+6)%7===index).length);

  return (
    <ScreenShell title="Báo cáo tiến độ" userTab="groups">
      <SegmentedTabs items={['Tuần', 'Tháng']} active={tab} onChange={setTab} />
      {!selectedGroupId&&<Text>Chưa chọn nhóm.</Text>}{loading&&!!selectedGroupId&&<Text>Đang tải báo cáo...</Text>}{!!error&&<Text>{error}</Text>}
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: SPACING.md }}>
        <StatTile value={String(visible.length)} label="Hoạt động" tone="green" />
        <StatTile value={String(visible.filter(post=>post.kind==='chat').length)} label="Tin nhắn" tone="amber" />
        <StatTile value={`${tasks.filter(task=>task.taskStatus==='done').length}/${tasks.length}`} label="Hoàn thành" tone="blue" />
      </View>

      <Card>
        <Text style={[styles.rowTitle, { marginBottom: 10 }]}>Hoạt động theo ngày</Text>
        <MiniBarChart
          bars={counts.map((count,index)=>({label:index===6?'CN':`T${index+2}`,value:count?Math.round(count/Math.max(...counts)*100):0}))}
        />
      </Card>

      <Card>
        <Text style={[styles.rowTitle, { marginBottom: 12 }]}>Đóng góp thành viên</Text>
        <Text style={styles.rowSub}>Máy chủ chưa cung cấp thống kê theo thành viên.</Text>
      </Card>
    </ScreenShell>
  );
};

// 37. Modal xác nhận rời nhóm
export const U37LeaveGroupModalScreen: React.FC = () => {
  const { goBack, navigate, showToast,selectedGroupId } = useNav();
  return (
    <ConfirmModalOverlay
      backdrop={<U10GroupsListScreen />}
      icon="warning-outline"
      title="Rời khỏi nhóm?"
      message="Bạn sẽ không còn thấy bảng việc và tài liệu của nhóm này."
      confirmLabel="Rời nhóm"
      onCancel={goBack}
      onConfirm={async()=>{try{await api.groups.leave(selectedGroupId);showToast('Đã rời khỏi nhóm');navigate('u10_groups_list')}catch{showToast('Không thể rời nhóm. Trưởng nhóm cần chuyển quyền trước.')}}}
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
