import React, { useEffect, useState } from 'react';
import { Text, View } from '../../theme/themed-native';
import {
  Card,
  CheckboxRow,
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
import { api, type AuditRecord, type BroadcastRecord, type FeedbackRecord } from '../../services/api';

// 88. Gửi thông báo
export const A88SendBroadcastScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  const [target, setTarget] = useState('Tất cả');
  const [title,setTitle]=useState('');const [body,setBody]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  const send=async()=>{if(target!=='Tất cả'){setError('Gửi theo khoa/lớp chưa có contract; chọn Tất cả.');return}try{setBusy(true);setError('');const result=await api.broadcasts.send(title.trim(),body.trim());showToast(`Đã lưu ${result.recipientCount} thông báo vào hộp thư`);navigate('a89_broadcast_history')}catch{setError('Không gửi được thông báo. Kiểm tra tiêu đề, nội dung và quyền quản trị.')}finally{setBusy(false)}};
  return (
    <ScreenShell
      title="Gửi thông báo"
      showBack={false}
      isAdmin
      adminTab="comms"
      footer={
        <View style={{ gap: 10 }}>
          <PrimaryButton
            title={busy?'Đang gửi...':'Gửi thông báo'}
            icon="send-outline"
            onPress={send}
          />
          <SecondaryButton
            title="Lịch sử thông báo"
            onPress={() => navigate('a89_broadcast_history')}
          />
        </View>
      }
    >
      {!!error&&<Text>{error}</Text>}
      <InputField label="Tiêu đề" value={title} onChangeText={setTitle} icon="create-outline" />
      <InputField label="Nội dung" multiline value={body} onChangeText={setBody} />
      <SectionHeader
        title="Gửi tới"
        actionLabel="Mẫu thông báo"
        onAction={() => navigate('a90_notification_templates')}
      />
      <SegmentedTabs items={['Tất cả', 'Theo khoa', 'Theo lớp']} active={target} onChange={setTarget} />
      <Text>Thông báo được lưu vào hộp thư trong ứng dụng. Push và email đang dùng adapter giả lập.</Text>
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
  const [items,setItems]=useState<BroadcastRecord[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{let active=true;api.broadcasts.list().then(result=>{if(active)setItems(result.items)}).catch(()=>{if(active)setError('Không tải được lịch sử thông báo.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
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
      {loading&&<Text>Đang tải lịch sử...</Text>}{!!error&&<Text>{error}</Text>}
      {tab!=='Đã gửi'&&<Text>Chưa có thông báo hẹn giờ hoặc bản nháp.</Text>}
      {tab==='Đã gửi'&&!loading&&!error&&items.length===0&&<Text>Chưa gửi thông báo.</Text>}
      {tab==='Đã gửi'&&items.map(item=><Card key={item.id} tone="amber"><ListRow icon="notifications-outline" title={item.title} subtitle={`${new Date(item.createdAt).toLocaleString('vi-VN')} · ${item.recipientCount} hộp thư`} badge={{label:'Đã lưu',tone:'blue'}}/></Card>)}
    </ScreenShell>
  );
};

// 90. Mẫu thông báo
export const A90NotificationTemplatesScreen: React.FC = () => {
  const { showToast } = useNav();
  const [templates,setTemplates]=useState<{id:string;title:string;body:string}[]>([]);const [title,setTitle]=useState('');const [body,setBody]=useState('');const [editingId,setEditingId]=useState('');const [loading,setLoading]=useState(true);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  useEffect(()=>{let active=true;api.admin.settings().then(result=>{const value=result.items.find(item=>item.key==='notification_templates')?.value;if(active&&Array.isArray(value))setTemplates(value.filter(item=>item&&typeof item.id==='string'&&typeof item.title==='string'&&typeof item.body==='string'))}).catch(()=>{if(active)setError('Không tải được mẫu thông báo.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  const save=async()=>{if(!title.trim()||!body.trim()){setError('Nhập tiêu đề và nội dung mẫu.');return}try{setBusy(true);setError('');const id=editingId||`template-${Date.now()}`;const next=[...templates.filter(item=>item.id!==id),{id,title:title.trim(),body:body.trim()}];await api.admin.saveSetting('notification_templates',next);setTemplates(next);setEditingId('');setTitle('');setBody('');showToast('Đã lưu mẫu thông báo')}catch{setError('Không lưu được mẫu thông báo.')}finally{setBusy(false)}};
  return (
    <ScreenShell
      title="Mẫu thông báo"
      isAdmin
      footer={
        <PrimaryButton
          title={busy?'Đang lưu...':editingId?'Lưu mẫu':'+ Tạo mẫu mới'}
          onPress={save}
        />
      }
    >
      {loading&&<Text>Đang tải mẫu...</Text>}{!!error&&<Text>{error}</Text>}
      <InputField label="Tiêu đề mẫu" value={title} onChangeText={setTitle}/>
      <InputField label="Nội dung mẫu" multiline value={body} onChangeText={setBody}/>
      {!loading&&templates.length===0&&<Text>Chưa có mẫu thông báo.</Text>}
      {templates.map(item=><Card key={item.id} tone="amber"><ListRow icon="notifications-outline" title={item.title} subtitle={item.body} onPress={()=>{setEditingId(item.id);setTitle(item.title);setBody(item.body)}}/></Card>)}
    </ScreenShell>
  );
};

// 91. Phản hồi & báo cáo
export const A91FeedbackReportsScreen: React.FC = () => {
  const { navigate,setSelectedFeedbackId } = useNav();
  const [tab, setTab] = useState('Mới');
  const [items,setItems]=useState<FeedbackRecord[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{let active=true;api.feedback.adminList().then(result=>{if(active)setItems(result.items)}).catch(()=>{if(active)setError('Không tải được phản hồi.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  const status=tab==='Mới'?'new':tab==='Đang xử lý'?'in_progress':'closed';
  return (
    <ScreenShell title="Phản hồi & báo cáo" isAdmin adminTab="comms">
      <SegmentedTabs items={['Mới', 'Đang xử lý', 'Đã xong']} active={tab} onChange={setTab} />
      {loading&&<Text>Đang tải phản hồi...</Text>}{!!error&&<Text>{error}</Text>}
      {!loading&&!error&&items.filter(item=>item.status===status).length===0&&<Text>Chưa có phản hồi trong mục này.</Text>}
      {items.filter(item=>item.status===status).map(item=><Card key={item.id} tone={item.kind==='bug'?'red':'amber'} onPress={()=>{setSelectedFeedbackId(item.id);navigate('a92_feedback_detail')}}><ListRow icon="document-text-outline" title={item.title} subtitle={`${new Date(item.createdAt).toLocaleDateString('vi-VN')} · ${item.kind}`} badge={{label:tab,tone:'blue'}} onPress={()=>{setSelectedFeedbackId(item.id);navigate('a92_feedback_detail')}}/></Card>)}
    </ScreenShell>
  );
};

// 92. Chi tiết phản hồi
export const A92FeedbackDetailScreen: React.FC = () => {
  const { goBack, showToast,selectedFeedbackId } = useNav();
  const [item,setItem]=useState<FeedbackRecord|null>(null);const [response,setResponse]=useState('');const [loading,setLoading]=useState(true);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  useEffect(()=>{if(!selectedFeedbackId)return;let active=true;api.feedback.adminGet(selectedFeedbackId).then(result=>{if(active){setItem(result);setResponse(result.response||'')}}).catch(()=>{if(active)setError('Không tải được chi tiết phản hồi.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[selectedFeedbackId]);
  const update=async(status:FeedbackRecord['status'])=>{if(!item)return;try{setBusy(true);setError('');await api.feedback.adminUpdate(item.id,status,response.trim()||null);showToast('Đã lưu phản hồi');goBack()}catch{setError('Không lưu được phản hồi.')}finally{setBusy(false)}};
  return (
    <ScreenShell
      title="Chi tiết phản hồi"
      isAdmin
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <SecondaryButton
            title="Đóng phản hồi"
            style={{ flex: 1 }}
            onPress={()=>void update('closed')}
          />
          <PrimaryButton
            title={busy?'Đang lưu...':'Lưu trả lời'}
            icon="send-outline"
            style={{ flex: 1 }}
            onPress={()=>void update('in_progress')}
          />
        </View>
      }
    >
      {loading&&!!selectedFeedbackId&&<Text>Đang tải phản hồi...</Text>}{!selectedFeedbackId&&<Text>Chưa chọn phản hồi.</Text>}{!!error&&<Text>{error}</Text>}
      <Text style={{ fontSize: 17, fontWeight: '800', color: COLORS.text }}>{item?.title||'Phản hồi'}</Text>
      <Text style={{ fontSize: 12.5, color: COLORS.textMuted, marginTop: 2, marginBottom: 12 }}>
        {item?.accountId||'—'} · {item?new Date(item.createdAt).toLocaleDateString('vi-VN'):'—'} · {item?.kind||'—'}
      </Text>
      <Card><Text>{item?.body||'—'}</Text></Card>
      <KeyValueTable rows={[{label:'Trạng thái',value:item?.status||'—'},{label:'Mã phản hồi',value:item?.id||'—'}]} />

      <InputField
        label="Phản hồi cho người dùng"
        multiline
        value={response}
        onChangeText={setResponse}
        icon="chatbubble-ellipses-outline"
      />
    </ScreenShell>
  );
};

// 93. Nhật ký hoạt động
export const A93ActivityLogsScreen: React.FC = () => {
  const [tab, setTab] = useState('Tất cả');
  const [query,setQuery]=useState('');const [items,setItems]=useState<AuditRecord[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{let active=true;api.admin.audit().then(result=>{if(active)setItems(result.items)}).catch(()=>{if(active)setError('Không tải được nhật ký hoạt động.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  const visible=items.filter(item=>(tab==='Tất cả'||(tab==='Đăng nhập'?item.action.includes('login'):!item.action.includes('login')))&&`${item.action} ${item.subjectType} ${item.subjectId} ${item.actorId||''}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <ScreenShell title="Nhật ký hoạt động" isAdmin adminTab="system">
      <InputField placeholder="Tìm theo người dùng, hành động..." icon="search-outline" value={query} onChangeText={setQuery} />
      <SegmentedTabs items={['Tất cả', 'Đăng nhập', 'Dữ liệu']} active={tab} onChange={setTab} />
      {loading&&<Text>Đang tải nhật ký...</Text>}{!!error&&<Text>{error}</Text>}
      {!loading&&!error&&visible.length===0&&<Text>Chưa có sự kiện phù hợp.</Text>}
      <Card>{visible.map(item=><ListRow key={item.id} icon="document-text-outline" title={`${item.action} · ${item.subjectType}`} subtitle={`${new Date(item.createdAt).toLocaleString('vi-VN')} · ${item.subjectId}`}/>)}</Card>
    </ScreenShell>
  );
};
