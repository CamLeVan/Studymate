import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from '../../theme/themed-native';
import {
  Card,
  ConfirmModalOverlay,
  DangerOutlineButton,
  IllustrationCard,
  InputField,
  KeyValueTable,
  ListRow,
  PillBadge,
  PrimaryButton,
  ProgressBar,
  ScreenShell,
  SecondaryButton,
  SelectField,
  SectionHeader,
  SegmentedTabs,
  StatTile,
  ToggleRow,
} from '../../components/ui';
import { useNav } from '../../navigation/NavigationContext';
import { COLORS, SPACING } from '../../theme/tokens';
import { api, type Course, type DocumentRecord, type GroupMember, type QuizRecord, type StudyGroup } from '../../services/api';

// 81. Quản lý lịch thi
export const A81AdminExamsScreen: React.FC = () => {
  const { showToast } = useNav();
  const [tab, setTab] = useState('Sắp tới');
  const [quizzes,setQuizzes]=useState<QuizRecord[]>([]);const [courses,setCourses]=useState<Course[]>([]);
  const [courseId,setCourseId]=useState('');const [title,setTitle]=useState('');const [opensAt,setOpensAt]=useState('');const [closesAt,setClosesAt]=useState('');
  const [editingId,setEditingId]=useState('');
  const [loading,setLoading]=useState(true);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  const [now]=useState(()=>Date.now());
  useEffect(()=>{let active=true;Promise.all([api.quizzes.adminList(),api.courses.adminList()]).then(([q,c])=>{if(active){setQuizzes(q.items);setCourses(c.items);setCourseId(c.items[0]?.id||'')}}).catch(()=>{if(active)setError('Không tải được bài kiểm tra hoặc môn học.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  const save=async()=>{if(!courseId||!title.trim()){setError('Chọn môn học và nhập tên bài kiểm tra.');return}try{setBusy(true);setError('');if(editingId){const quiz=await api.quizzes.update(editingId,title.trim());setQuizzes(current=>current.map(item=>item.id===editingId?quiz:item));showToast('Đã sửa bài kiểm tra')}else{const quiz=await api.quizzes.create({courseId,title:title.trim(),opensAt:opensAt.trim()?new Date(opensAt).toISOString():null,closesAt:closesAt.trim()?new Date(closesAt).toISOString():null});setQuizzes(current=>[quiz,...current]);showToast('Đã tạo bài kiểm tra')}setEditingId('');setTitle('');setOpensAt('');setClosesAt('')}catch{setError('Không lưu được bài kiểm tra. Kiểm tra ngày giờ và quyền quản trị.')}finally{setBusy(false)}};
  const remove=async()=>{if(!editingId||busy)return;try{setBusy(true);await api.quizzes.remove(editingId);setQuizzes(current=>current.filter(item=>item.id!==editingId));setEditingId('');setTitle('');showToast('Đã xóa bài kiểm tra')}catch{setError('Không xóa được bài kiểm tra.')}finally{setBusy(false)}};
  const visible=quizzes.filter(q=>tab==='Sắp tới'?(!q.closesAt||new Date(q.closesAt).getTime()>=now):Boolean(q.closesAt&&new Date(q.closesAt).getTime()<now));
  return (
    <ScreenShell
      title="Quản lý lịch thi"
      isAdmin
      adminTab="academic"
      footer={
        <View style={{gap:8}}><PrimaryButton title={busy?'Đang lưu...':editingId?'Lưu bài kiểm tra':'+ Tạo lịch thi'} onPress={save}/>{!!editingId&&<DangerOutlineButton title="Xóa bài kiểm tra" onPress={remove}/>}</View>
      }
    >
      <SegmentedTabs items={['Sắp tới', 'Đã thi']} active={tab} onChange={setTab} />
      {loading&&<Text>Đang tải bài kiểm tra...</Text>}{!!error&&<Text>{error}</Text>}
      <SelectField label="Môn học" value={courses.find(c=>c.id===courseId)?.title||'Chưa có môn học'} icon="book-outline" onPress={()=>{const next=(courses.findIndex(c=>c.id===courseId)+1)%courses.length;if(courses[next])setCourseId(courses[next].id)}} />
      <InputField label="Tên bài kiểm tra" value={title} onChangeText={setTitle} icon="create-outline" />
      <InputField label="Mở lúc (ISO 8601, tùy chọn)" value={opensAt} onChangeText={setOpensAt} icon="calendar-outline" />
      <InputField label="Đóng lúc (ISO 8601, tùy chọn)" value={closesAt} onChangeText={setClosesAt} icon="calendar-outline" />
      {!!editingId&&<Text>Chế độ sửa chỉ thay đổi tên; thời gian mở/đóng giữ nguyên.</Text>}
      <Card>
        {!loading&&visible.length===0&&<Text>Chưa có bài kiểm tra.</Text>}
        {visible.map(q=><ListRow key={q.id} icon="server-outline" title={`${courses.find(c=>c.id===q.courseId)?.title||'Môn học'} · ${q.title}`} subtitle={q.opensAt?new Date(q.opensAt).toLocaleString('vi-VN'):'Chưa đặt ngày mở'} badge={{label:q.closesAt&&new Date(q.closesAt).getTime()<now?'Đã đóng':'Sắp tới',tone:'blue'}} onPress={()=>{setEditingId(q.id);setCourseId(q.courseId);setTitle(q.title);setOpensAt(q.opensAt||'');setClosesAt(q.closesAt||'')}}/>)}
      </Card>
    </ScreenShell>
  );
};

// 82. Quản lý nhóm
export const A82AdminGroupsScreen: React.FC = () => {
  const { navigate,setSelectedGroupId } = useNav();
  const [tab, setTab] = useState('Tất cả');
  const [query,setQuery]=useState('');const [groups,setGroups]=useState<StudyGroup[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{let active=true;api.groups.adminList().then(result=>{if(active)setGroups(result.items)}).catch(()=>{if(active)setError('Không tải được nhóm.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  return (
    <ScreenShell title="Quản lý nhóm" isAdmin adminTab="academic">
      <InputField placeholder="Tìm nhóm, mã nhóm..." value={query} onChangeText={setQuery} icon="search-outline" />
      <SegmentedTabs items={['Tất cả', 'Hoạt động', 'Quá hạn']} active={tab} onChange={setTab} />
      {loading&&<Text>Đang tải nhóm...</Text>}{!!error&&<Text>{error}</Text>}
      {groups.filter(group=>`${group.name} ${group.inviteCode}`.toLowerCase().includes(query.toLowerCase())).map((g) => (
        <Card
          key={g.id}
          tone="amber"
          onPress={() => {setSelectedGroupId(g.id);navigate('a83_admin_group_detail')}}
        >
          <View style={styles.rowBetween}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={styles.rowTitle}>{g.name} · {g.inviteCode}</Text>
              <Text style={styles.sub}>{g.memberCount} thành viên</Text>
            </View>
            <PillBadge label="Nhóm" tone="amber" />
          </View>
        </Card>
      ))}
    </ScreenShell>
  );
};

// 83. Chi tiết nhóm Admin
export const A83AdminGroupDetailScreen: React.FC = () => {
  const { navigate, showToast,selectedGroupId } = useNav();
  const [group,setGroup]=useState<StudyGroup|null>(null);const [members,setMembers]=useState<GroupMember[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{if(!selectedGroupId)return;let active=true;Promise.all([api.groups.adminList(),api.groups.adminMembers(selectedGroupId)]).then(([g,m])=>{if(active){setGroup(g.items.find(item=>item.id===selectedGroupId)||null);setMembers(m.items)}}).catch(()=>{if(active)setError('Không tải được nhóm.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[selectedGroupId]);
  return (
    <ScreenShell
      title={group?.name||'Chi tiết nhóm'}
      isAdmin
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <DangerOutlineButton
            title="Giải tán nhóm"
            style={{ flex: 1 }}
            onPress={() => navigate('a84_dissolve_group_modal')}
          />
          <PrimaryButton
            title="Nhắn trưởng nhóm"
            style={{ flex: 1 }}
            onPress={async () => {
              const owner = members.find((m) => m.role === 'owner');
              if (!owner || !group) { showToast('Không tìm thấy trưởng nhóm.'); return; }
              try {
                await api.notifications.create(owner.accountId, `Thông báo từ Quản trị · ${group.name}`, 'Quản trị viên yêu cầu kiểm tra tiến độ và hoạt động của nhóm.');
                showToast(`Đã gửi thông báo tới ${owner.displayName}`);
              } catch { showToast('Không gửi được thông báo.'); }
            }}
          />
        </View>
      }
    >
      {loading&&<Text>Đang tải nhóm...</Text>}{!!error&&<Text>{error}</Text>}
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: SPACING.md }}>
        <StatTile value={String(group?.memberCount||0)} label="Thành viên" tone="blue" />
        <StatTile value="—" label="Tiến độ" tone="blue" />
        <StatTile value="—" label="Việc quá hạn" tone="amber" />
      </View>

      <KeyValueTable
        rows={[
          { label: 'Mã nhóm', value: group?.inviteCode||'—' },
          { label: 'Trưởng nhóm', value: members.find(member=>member.role==='owner')?.displayName||'—' },
          { label: 'Mô tả', value: group?.description||'—' },
        ]}
      />

      <SectionHeader title="Thành viên" />
      <Card>
        {members.map(member=><ListRow key={member.accountId} icon="person-outline" title={member.displayName} subtitle={member.role==='owner'?'Trưởng nhóm':'Thành viên'} />)}
      </Card>
    </ScreenShell>
  );
};

// 84. Modal Giải tán nhóm
export const A84DissolveGroupModalScreen: React.FC = () => {
  const { goBack, navigate, showToast,selectedGroupId } = useNav();
  return (
    <ConfirmModalOverlay
      backdrop={<A83AdminGroupDetailScreen />}
      icon="warning-outline"
      title="Giải tán nhóm?"
      message="Toàn bộ bảng việc và tệp đính kèm của nhóm sẽ bị lưu trữ. 5 thành viên sẽ nhận thông báo."
      confirmLabel="Giải tán"
      onCancel={goBack}
      onConfirm={async()=>{try{await api.groups.adminRemove(selectedGroupId);showToast('Đã giải tán nhóm');navigate('a82_admin_groups')}catch{showToast('Không giải tán được nhóm.')}}}
    />
  );
};

// 85. Quản lý tài liệu
export const A85AdminDocsScreen: React.FC = () => {
  const { navigate, showToast,setSelectedDocumentId } = useNav();
  const [tab, setTab] = useState('Tất cả');
  const [query,setQuery]=useState('');const [docs,setDocs]=useState<DocumentRecord[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{let active=true;api.documents.adminList().then(result=>{if(active)setDocs(result.items)}).catch(()=>{if(active)setError('Không tải được tài liệu.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  return (
    <ScreenShell
      title="Quản lý tài liệu"
      isAdmin
      adminTab="academic"
      footer={
        <View style={{ gap: 10 }}>
          <PrimaryButton
            title="+ Tạo thư mục môn"
            onPress={() => showToast('Thư mục môn học chưa có API tạo.')}
          />
          <SecondaryButton
            title="Kiểm duyệt tài liệu"
            onPress={() => navigate('a86_moderate_docs')}
          />
        </View>
      }
    >
      <InputField placeholder="Tìm tài liệu, thư mục..." value={query} onChangeText={setQuery} icon="search-outline" />
      <SegmentedTabs items={['Tất cả', 'Môn học', 'Nhóm']} active={tab} onChange={setTab} />
      {loading&&<Text>Đang tải tài liệu...</Text>}{!!error&&<Text>{error}</Text>}
      <Card>
        {docs.filter(doc=>doc.title.toLowerCase().includes(query.toLowerCase())&&(tab==='Tất cả'||(tab==='Môn học'&&doc.visibility==='course')||(tab==='Nhóm'&&doc.visibility==='group'))).map(doc=><ListRow key={doc.id} icon="document-text-outline" title={doc.title} subtitle={`${doc.mimeType} · ${doc.moderationStatus||'pending'}`} badge={{label:doc.visibility,tone:'blue'}} onPress={()=>{setSelectedDocumentId(doc.id);navigate('a86_moderate_docs')}}/>)}
        {!loading&&!error&&docs.length===0&&<Text>Chưa có tài liệu.</Text>}
      </Card>
    </ScreenShell>
  );
};

// 86. Kiểm duyệt tài liệu
export const A86ModerateDocsScreen: React.FC = () => {
  const { showToast,selectedDocumentId,setSelectedDocumentId } = useNav();
  const tabStatus:Record<string,NonNullable<DocumentRecord['moderationStatus']>>={'Chờ duyệt':'pending','Đã duyệt':'approved','Từ chối':'rejected'};
  const statusLabel:Record<string,string>={pending:'Chờ duyệt',approved:'Đã duyệt',rejected:'Từ chối'};
  const [docs,setDocs]=useState<DocumentRecord[]>([]);const [reason,setReason]=useState('');const [loading,setLoading]=useState(true);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  const [tab, setTab] = useState('Chờ duyệt');
  useEffect(()=>{let active=true;api.documents.adminList().then(result=>{if(!active)return;setDocs(result.items);
    // When opened from a specific document, jump to the tab matching its status.
    const initial=result.items.find(item=>item.id===selectedDocumentId);if(initial)setTab(statusLabel[initial.moderationStatus||'pending'])
  }).catch(()=>{if(active)setError('Không tải được tài liệu.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}
  // eslint-disable-next-line react-hooks/exhaustive-deps -- load once on mount
  },[]);
  const doc=docs.find(item=>item.id===selectedDocumentId)||null;
  const visible=docs.filter(item=>(item.moderationStatus||'pending')===tabStatus[tab]);
  const moderate=async(status:'approved'|'rejected')=>{
    if(!doc){showToast('Hãy chọn một tài liệu trong danh sách.');return}
    if(status==='rejected'&&!reason.trim()){showToast('Vui lòng nhập lý do từ chối.');return}
    try{setBusy(true);const updated=await api.documents.moderate(doc.id,status,reason.trim()||undefined);setDocs(prev=>prev.map(item=>item.id===updated.id?updated:item));setReason('');setSelectedDocumentId('');showToast(status==='approved'?'Đã duyệt tài liệu':'Đã từ chối tài liệu')}
    catch{showToast('Không cập nhật được trạng thái kiểm duyệt.')}
    finally{setBusy(false)}
  };
  return (
    <ScreenShell
      title="Kiểm duyệt tài liệu"
      isAdmin
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <DangerOutlineButton
            title="Từ chối"
            style={{ flex: 1 }}
            onPress={()=>{if(!busy)moderate('rejected')}}
          />
          <PrimaryButton
            title="Duyệt"
            icon="checkmark"
            style={{ flex: 1 }}
            onPress={()=>{if(!busy)moderate('approved')}}
          />
        </View>
      }
    >
      <SegmentedTabs items={['Chờ duyệt', 'Đã duyệt', 'Từ chối']} active={tab} onChange={setTab} />
      {loading&&<Text>Đang tải tài liệu...</Text>}{busy&&<Text>Đang cập nhật...</Text>}{!!error&&<Text>{error}</Text>}
      <Card>
        {visible.map(item=><ListRow key={item.id} icon={item.id===doc?.id?'checkmark-circle':'document-text-outline'} title={item.title} subtitle={`${item.mimeType} · ${new Date(item.createdAt).toLocaleDateString('vi-VN')}${item.moderationReason?` · ${item.moderationReason}`:''}`} badge={item.id===doc?.id?{label:'Đang chọn',tone:'blue'}:undefined} onPress={()=>{setSelectedDocumentId(item.id);setReason('')}}/>)}
        {!loading&&!error&&visible.length===0&&<Text style={styles.sub}>Không có tài liệu {tab.toLowerCase()}.</Text>}
      </Card>
      <Card>
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.rowTitle}>{doc?.title||'Chưa chọn tài liệu'}</Text>
            <Text style={styles.sub}>Trạng thái: {doc?.moderationStatus||'—'}</Text>
          </View>
          <PillBadge label={doc?.mimeType.split('/').pop()?.toUpperCase()||'TỆP'} tone="blue" />
        </View>
      </Card>
      <IllustrationCard icon="document-text-outline" title="Nội dung tệp cần bộ lưu trữ" />
      <InputField label="Lý do từ chối (nếu có)" value={reason} onChangeText={setReason} placeholder="Nhập lý do..." icon="create-outline" />
    </ScreenShell>
  );
};

// 87. Dung lượng lưu trữ
export const A87StorageScreen: React.FC = () => {
  const { showToast } = useNav();
  const [docs,setDocs]=useState<DocumentRecord[]>([]);const [warn90,setWarn90]=useState(true);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{let active=true;Promise.all([api.documents.adminList(),api.admin.settings().catch(()=>({items:[]}))]).then(([result,s])=>{if(active){setDocs(result.items);const w=s.items.find(i=>i.key==='storage.warn_90')?.value;if(typeof w==='boolean')setWarn90(w)}}).catch(()=>{if(active)setError('Không tải được thống kê tài liệu.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  const categories=[{name:'PDF',count:docs.filter(doc=>doc.mimeType.includes('pdf')).length,color:COLORS.primary},{name:'Slide',count:docs.filter(doc=>doc.mimeType.includes('presentation')).length,color:COLORS.success},{name:'Hình ảnh',count:docs.filter(doc=>doc.mimeType.startsWith('image/')).length,color:COLORS.purple},{name:'Khác',count:docs.filter(doc=>!doc.mimeType.includes('pdf')&&!doc.mimeType.includes('presentation')&&!doc.mimeType.startsWith('image/')).length,color:COLORS.warning}];
  return (
    <ScreenShell
      title="Dung lượng lưu trữ"
      isAdmin
      footer={
        <PrimaryButton
          title="Nâng cấp dung lượng"
          onPress={() => showToast('Nâng cấp dung lượng chưa có API yêu cầu.')}
        />
      }
    >
      {loading&&<Text>Đang tải thống kê...</Text>}{!!error&&<Text>{error}</Text>}
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: SPACING.md }}>
        <StatTile value={String(docs.length)} label="Metadata tệp" tone="blue" />
        <StatTile value="—" label="Dung lượng còn" tone="amber" />
      </View>

      <Card>
        <Text style={[styles.rowTitle, { marginBottom: 12 }]}>Theo loại tệp</Text>
        <View style={{ gap: 10 }}>
          {categories.map((t) => (
            <View key={t.name}>
              <View style={[styles.rowBetween, { marginBottom: 4 }]}>
                <Text style={styles.sub}>{t.name}</Text>
                <Text style={{ fontSize: 12.5, fontWeight: '700', color: t.color }}>{t.count} tệp</Text>
              </View>
              <ProgressBar percent={docs.length?Math.round(t.count/docs.length*100):0} color={t.color} height={6} />
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <Text style={[styles.rowTitle, { marginBottom: 12 }]}>Theo khoa</Text>
        <Text style={styles.sub}>Metadata chưa gắn khoa; không thể tính dung lượng theo khoa.</Text>
      </Card>

      <Card>
        <ToggleRow icon="alert-circle-outline" title="Cảnh báo khi dùng trên 90%" value={warn90} onValueChange={(v)=>{setWarn90(v);void api.admin.saveSetting('storage.warn_90',v).then(()=>showToast('Đã lưu cài đặt cảnh báo dung lượng')).catch(()=>showToast('Không lưu được cài đặt.'))}} />
      </Card>
    </ScreenShell>
  );
};

const styles = StyleSheet.create({
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  sub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
});
