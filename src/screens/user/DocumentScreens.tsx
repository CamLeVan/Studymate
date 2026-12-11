import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View , Ionicons } from '../../theme/themed-native';
import {
  AvatarCircle,
  Card,
  CheckboxRow,
  InputField,
  ListRow,
  PillBadge,
  PrimaryButton,
  ProgressBar,
  ScreenShell,
  SecondaryButton,
  SectionHeader,
  SegmentedTabs,
} from '../../components/ui';
import { useNav } from '../../navigation/NavigationContext';
import { COLORS, RADII, SPACING } from '../../theme/tokens';
import { api, type AssignmentRecord, type DocumentRecord, type StudyGroup } from '../../services/api';

// 44. Slide bài giảng
export const U44LectureSlidesScreen: React.FC = () => {
  const { navigate,setSelectedDocumentId } = useNav();
  const [query,setQuery]=useState('');const [docs,setDocs]=useState<DocumentRecord[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{let active=true;api.documents.list(query).then(result=>{if(active)setDocs(result.items)}).catch(()=>{if(active)setError('Không tải được tài liệu.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[query]);

  return (
    <ScreenShell
      title="Slide bài giảng"
      userTab="docs"
      footer={
        <PrimaryButton
          title="+ Tải tệp lên"
          onPress={() => navigate('u45_upload_file')}
        />
      }
    >
      <InputField placeholder="Tìm trong thư mục..." value={query} onChangeText={setQuery} icon="search-outline" />
      {loading&&<Text>Đang tải tài liệu...</Text>}{!!error&&<Text>{error}</Text>}
      <Card>
        {docs.map((doc) => (
          <ListRow
            key={doc.id}
            icon={doc.mimeType.includes('presentation') ? 'easel-outline' : 'document-text-outline'}
            title={doc.title}
            subtitle={new Date(doc.createdAt).toLocaleDateString('vi-VN')}
            badge={{ label:doc.mimeType.split('/').pop()?.toUpperCase()||'TỆP', tone: 'blue' }}
            onPress={() => {setSelectedDocumentId(doc.id);navigate('u14_file_preview')}}
          />
        ))}
        {!loading&&!error&&docs.length===0&&<Text>Chưa có tài liệu.</Text>}
      </Card>
    </ScreenShell>
  );
};

// 45. Tải tệp lên
export const U45UploadFileScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  const [title,setTitle]=useState('');const [mimeType,setMimeType]=useState('text/plain');const [sampleSelected,setSampleSelected]=useState(false);const [busy,setBusy]=useState(false);
  return (
    <ScreenShell
      title="Tải tệp lên"
      footer={
        <PrimaryButton
          title={busy?'Đang tải...':'Tải tệp mẫu lên'}
          icon="cloud-upload-outline"
          onPress={async()=>{if(!sampleSelected){showToast('Hãy chọn tệp mẫu trước.');return}try{setBusy(true);await api.documents.mockUpload(title,mimeType);showToast('Đã tải tệp mẫu lên');goBack()}catch{showToast('Không tải được tệp mẫu.')}finally{setBusy(false)}}}
        />
      }
    >
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => {setSampleSelected(true);setTitle(previous=>previous||'StudyMate-sample.txt');showToast('Đã chọn tệp mẫu cục bộ.')}}
        style={styles.dropzone}
      >
        <Ionicons name="cloud-upload-outline" size={28} color={COLORS.primary} />
        <Text style={styles.dropzoneText}>{sampleSelected?'Đã chọn StudyMate-sample.txt':'Chọn tệp mẫu'}</Text>
      </TouchableOpacity>

      <InputField label="Tên tệp" value={title} onChangeText={setTitle} icon="folder-outline" />
      <InputField label="MIME type" value={mimeType} onChangeText={setMimeType} icon="checkbox-outline" />
      <InputField label="Nguồn lưu trữ" value="Mock Adapter cục bộ" icon="key-outline" />

      <Card>
        <Text style={styles.rowTitle}>{sampleSelected?'Tệp mẫu sẵn sàng':'Chưa chọn tệp mẫu'}</Text>
        <View style={[styles.rowBetween, { marginVertical: 8 }]}>
          <Text style={styles.sub}>Tiến trình</Text>
          <Text style={{ fontSize: 13, fontWeight: '700', color: COLORS.primary }}>{sampleSelected?'100%':'0%'}</Text>
        </View>
        <ProgressBar percent={sampleSelected?100:0} />
      </Card>

      <Card style={{ paddingVertical: 8 }}>
        <CheckboxRow label="Chia sẻ cho cả nhóm" defaultChecked />
      </Card>
    </ScreenShell>
  );
};

// 46. Tài liệu đã lưu
export const U46SavedDocsScreen: React.FC = () => {
  const { navigate,setSelectedDocumentId } = useNav();
  const [tab, setTab] = useState('Tất cả');
  const [query,setQuery]=useState('');const [docs,setDocs]=useState<DocumentRecord[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{let active=true;api.documents.bookmarks().then(result=>{if(active)setDocs(result.items)}).catch(()=>{if(active)setError('Không tải được tài liệu đã lưu.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  return (
    <ScreenShell title="Tài liệu đã lưu" userTab="profile">
      <InputField placeholder="Tìm trong tài liệu đã lưu..." value={query} onChangeText={setQuery} icon="search-outline" />
      <SegmentedTabs items={['Tất cả', 'PDF', 'Slide']} active={tab} onChange={setTab} />
      {loading&&<Text>Đang tải tài liệu...</Text>}{!!error&&<Text>{error}</Text>}
      <Card>
        {docs.filter(doc=>doc.title.toLowerCase().includes(query.toLowerCase())&&(tab==='Tất cả'||(tab==='PDF'&&doc.mimeType.includes('pdf'))||(tab==='Slide'&&doc.mimeType.includes('presentation')))).map(doc=><ListRow key={doc.id} icon="document-text-outline" title={doc.title} subtitle={new Date(doc.createdAt).toLocaleDateString('vi-VN')} badge={{label:doc.mimeType.split('/').pop()?.toUpperCase()||'TỆP',tone:'blue'}} onPress={()=>{setSelectedDocumentId(doc.id);navigate('u14_file_preview')}}/>)}
        {!loading&&!error&&docs.length===0&&<Text>Chưa có tài liệu.</Text>}
      </Card>
    </ScreenShell>
  );
};

// 47. Kết quả tìm kiếm
export const U47SearchResultsScreen: React.FC = () => {
  const { navigate,searchQuery,setSearchQuery,setSelectedDocumentId,setSelectedAssignmentId,setSelectedGroupId } = useNav();
  const [tab, setTab] = useState('Tất cả');
  const [docs,setDocs]=useState<DocumentRecord[]>([]);const [tasks,setTasks]=useState<AssignmentRecord[]>([]);const [groups,setGroups]=useState<StudyGroup[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{let active=true;Promise.all([api.documents.list(searchQuery),api.assignments.list(),api.groups.list()]).then(([d,a,g])=>{if(active){setDocs(d.items);setTasks(a.items);setGroups(g.items)}}).catch(()=>{if(active)setError('Không tải được kết quả tìm kiếm.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[searchQuery]);
  const matches=(text:string)=>text.toLocaleLowerCase().includes(searchQuery.toLocaleLowerCase());
  const visibleDocs=docs.filter(doc=>matches(doc.title));const visibleTasks=tasks.filter(task=>matches(task.title));const visibleGroups=groups.filter(group=>matches(group.name));
  return (
    <ScreenShell title="Kết quả tìm kiếm">
      <InputField value={searchQuery} onChangeText={setSearchQuery} icon="search-outline" />
      <SegmentedTabs items={['Tất cả', 'Tài liệu', 'Việc', 'Nhóm']} active={tab} onChange={setTab} />
      <Text style={{ fontSize: 12, color: COLORS.textMuted, marginBottom: 10 }}>
        {visibleDocs.length+visibleTasks.length+visibleGroups.length} kết quả cho &quot;{searchQuery}&quot;
      </Text>
      {loading&&<Text>Đang tìm kiếm...</Text>}{!!error&&<Text>{error}</Text>}
      <Card>
        {(tab==='Tất cả'||tab==='Tài liệu')&&visibleDocs.map(doc=><ListRow key={doc.id} icon="document-text-outline" title={doc.title} subtitle="Tài liệu" badge={{label:'Tệp',tone:'blue'}} onPress={()=>{setSelectedDocumentId(doc.id);navigate('u14_file_preview')}}/>)}
        {(tab==='Tất cả'||tab==='Việc')&&visibleTasks.map(task=><ListRow key={task.id} icon="checkbox-outline" title={task.title} subtitle="Bài tập" badge={{label:'Việc',tone:'blue'}} onPress={()=>{setSelectedAssignmentId(task.id);navigate('u07_task_detail')}}/>)}
        {(tab==='Tất cả'||tab==='Nhóm')&&visibleGroups.map(group=><ListRow key={group.id} icon="people-outline" title={group.name} subtitle={`${group.memberCount} thành viên`} badge={{label:'Nhóm',tone:'teal'}} onPress={()=>{setSelectedGroupId(group.id);navigate('u05_group_board')}}/>)}
      </Card>
    </ScreenShell>
  );
};

// 48. Tìm kiếm
export const U48SearchHomeScreen: React.FC = () => {
  const { navigate,searchQuery,setSearchQuery } = useNav();
  return (
    <ScreenShell title="Tìm kiếm" userTab="home">
      <InputField placeholder="Tìm môn học, việc, tài liệu..." value={searchQuery} onChangeText={setSearchQuery} icon="search-outline" />
      <PrimaryButton title="Tìm kiếm" onPress={()=>navigate('u47_search_results')}/>

      <SectionHeader title="Gợi ý" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <TouchableOpacity onPress={() => navigate('u12_deadlines')}>
          <PillBadge label="Deadline gấp" tone="amber" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigate('u04_schedule_week')}>
          <PillBadge label="Lịch hôm nay" tone="blue" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigate('u10_groups_list')}>
          <PillBadge label="Nhóm của tôi" tone="blue" />
        </TouchableOpacity>
      </View>
    </ScreenShell>
  );
};

// 49. Chia sẻ tài liệu
export const U49ShareDocScreen: React.FC = () => {
  const { showToast,selectedDocumentId,goBack } = useNav();
  const [perm, setPerm] = useState('Được nhận xét');
  const [groupCode,setGroupCode]=useState('');const [groups,setGroups]=useState<StudyGroup[]>([]);const [link,setLink]=useState('');const [busy,setBusy]=useState(false);
  const [doc,setDoc]=useState<DocumentRecord|null>(null);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{if(!selectedDocumentId)return;let active=true;Promise.all([api.documents.get(selectedDocumentId),api.groups.list()]).then(([d,g])=>{if(active){setDoc(d);setGroups(g.items)}}).catch(()=>{if(active)setError('Không tải được tài liệu hoặc nhóm.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[selectedDocumentId]);
  const share=async()=>{if(!doc)return;const group=groups.find(item=>item.inviteCode.toLowerCase()===groupCode.trim().toLowerCase());if(!group){showToast('Nhập mã nhóm của bạn.');return}try{setBusy(true);await api.documents.share(doc.id,group.id,perm==='Chỉ xem'?'view':perm==='Chỉnh sửa'?'edit':'comment');showToast('Đã lưu quyền chia sẻ');goBack()}catch{showToast('Không chia sẻ được tài liệu.')}finally{setBusy(false)}};
  return (
    <ScreenShell
      title="Chia sẻ tài liệu"
      footer={
        <View style={{ gap: 10 }}>
          <PrimaryButton
            title={busy?'Đang chia sẻ...':'Chia sẻ'}
            onPress={share}
          />
          <SecondaryButton
            title="Xem liên kết mẫu"
            icon="link-outline"
            onPress={async()=>{if(!doc)return;try{const file=await api.documents.mockDownload(doc.id);setLink(file.downloadUrl)}catch{showToast('Không tạo được liên kết mẫu.')}}}
          />
        </View>
      }
    >
      {loading&&<Text>Đang tải tài liệu...</Text>}{!!error&&<Text>{error}</Text>}
      <Card>
        <View style={styles.rowBetween}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Ionicons name="document-text-outline" size={22} color={COLORS.primary} />
            <View>
              <Text style={styles.rowTitle}>{doc?.title||'Chưa chọn tài liệu'}</Text>
              <Text style={styles.sub}>{doc?.visibility||'—'}</Text>
            </View>
          </View>
          <PillBadge label={doc?.mimeType.split('/').pop()?.toUpperCase()||'TỆP'} tone="blue" />
        </View>
      </Card>

      <InputField label="Chia sẻ tới" value={groupCode} onChangeText={setGroupCode} placeholder={groups.map(group=>group.inviteCode).join(', ')} icon="people-outline" />
      {!!link&&<Text style={styles.sub} selectable>{link}</Text>}

      <SectionHeader title="Quyền truy cập" />
      <SegmentedTabs items={['Chỉ xem', 'Được nhận xét', 'Chỉnh sửa']} active={perm} onChange={setPerm} />

      <Card>
        <View style={styles.rowBetween}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <AvatarCircle initials="CN" size={34} color="#7A5AF8" />
            <View>
              <Text style={styles.rowTitle}>Cả nhóm</Text>
              <Text style={styles.sub}>{groups.find(group=>group.inviteCode.toLowerCase()===groupCode.toLowerCase())?.memberCount||0} thành viên</Text>
            </View>
          </View>
          <PillBadge label={perm} tone="blue" />
        </View>
      </Card>

      <InputField
        label="Lời nhắn"
        multiline
        defaultValue="Mọi người xem trước buổi họp nhé"
      />
    </ScreenShell>
  );
};

const styles = StyleSheet.create({
  dropzone: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.primary,
    borderRadius: RADII.md,
    backgroundColor: COLORS.primarySoft,
    paddingVertical: 24,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  dropzoneText: { fontSize: 13.5, fontWeight: '600', color: COLORS.primary, marginTop: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  sub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
});
