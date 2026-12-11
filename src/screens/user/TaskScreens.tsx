import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View , Ionicons } from '../../theme/themed-native';
import {
  Card,
  CheckboxRow,
  ConfirmModalOverlay,
  DangerOutlineButton,
  InputField,
  PillBadge,
  PrimaryButton,
  ScreenShell,
  SecondaryButton,
  SectionHeader,
  SegmentedTabs,
  SelectField,
} from '../../components/ui';
import { useNav } from '../../navigation/NavigationContext';
import { COLORS, RADII, SPACING } from '../../theme/tokens';
import { U07TaskDetailScreen } from './CoreScreens';
import { api, type AssignmentComment, type AssignmentRecord } from '../../services/api';

// 38. Chỉnh sửa việc
export const U38EditTaskScreen: React.FC = () => {
  const { navigate, showToast, goBack,selectedAssignmentId } = useNav();
  const [task,setTask]=useState<AssignmentRecord|null>(null);const [title,setTitle]=useState('');const [due,setDue]=useState('');const [instructions,setInstructions]=useState('');const [loading,setLoading]=useState(true);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  useEffect(()=>{if(!selectedAssignmentId)return;let active=true;api.assignments.get(selectedAssignmentId).then(result=>{if(active){setTask(result);setTitle(result.title);setDue(result.dueAt?.slice(0,10)||'');setInstructions(result.instructions||'')}}).catch(()=>{if(active)setError('Không tải được bài tập.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[selectedAssignmentId]);
  const save=async()=>{if(!task)return;try{setBusy(true);await api.assignments.update(task.id,{title,instructions,dueAt:due?new Date(`${due}T23:59:00`).toISOString():undefined});showToast('Đã lưu bài tập');goBack()}catch{showToast('Không lưu được bài tập hoặc bạn không có quyền.')}finally{setBusy(false)}};
  return (
    <ScreenShell
      title="Chỉnh sửa việc"
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <DangerOutlineButton
            title="Xóa việc"
            style={{ flex: 1 }}
            onPress={() => navigate('u41_delete_task_modal')}
          />
          <PrimaryButton
            title={busy?'Đang lưu...':'Lưu'}
            icon="checkmark"
            style={{ flex: 1 }}
            onPress={save}
          />
        </View>
      }
    >
      {loading&&<Text>Đang tải bài tập...</Text>}{!!error&&<Text>{error}</Text>}
      <InputField label="Tên việc" value={title} onChangeText={setTitle} icon="create-outline" />
      <SelectField label="Môn học" value={task?.courseId||'—'} icon="book-outline" />
      <InputField label="Hạn chót (YYYY-MM-DD)" value={due} onChangeText={setDue} icon="calendar-outline" />
      <Text style={styles.label}>Trạng thái</Text>
      <SegmentedTabs items={['Cần làm', 'Đang làm', 'Đã xong']} active={task?.submissionStatus==='submitted'?'Đã xong':'Cần làm'} onChange={()=>showToast('Trạng thái được cập nhật khi nộp bài.')} />
      <InputField label="Người phụ trách" placeholder="Theo lớp học đã đăng ký" icon="person-outline" />
      <InputField
        label="Ghi chú"
        multiline
        value={instructions}
        onChangeText={setInstructions}
      />
    </ScreenShell>
  );
};

// 39. Bình luận
export const U39TaskCommentsScreen: React.FC = () => {
  const { selectedAssignmentId,showToast } = useNav();
  const [draft, setDraft] = useState('');
  const [comments,setComments]=useState<AssignmentComment[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');const [busy,setBusy]=useState(false);
  useEffect(()=>{if(!selectedAssignmentId)return;let active=true;api.assignments.comments(selectedAssignmentId).then(result=>{if(active)setComments(result.items)}).catch(()=>{if(active)setError('Không tải được bình luận.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[selectedAssignmentId]);
  const send=async()=>{if(!selectedAssignmentId||!draft.trim())return;try{setBusy(true);const comment=await api.assignments.comment(selectedAssignmentId,draft);setComments(previous=>[...previous,comment]);setDraft('')}catch{showToast('Không gửi được bình luận.')}finally{setBusy(false)}};
  return (
    <ScreenShell
      title={`Bình luận (${comments.length})`}
      footer={
        <View style={styles.commentBar}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Viết bình luận..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.commentInput}
          />
          <TouchableOpacity
            onPress={send}
            style={styles.sendBtn}
          >
            <Ionicons name="send" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      }
    >
      {loading&&<Text>Đang tải bình luận...</Text>}{!!error&&<Text>{error}</Text>}{busy&&<Text>Đang gửi...</Text>}
      {comments.map((c) => (
        <Card key={c.id}>
          <View style={styles.rowBetween}>
            <Text style={styles.rowTitle}>{c.authorId}</Text>
            <PillBadge label={new Date(c.createdAt).toLocaleDateString('vi-VN')} tone="blue" />
          </View>
          <Text style={styles.commentBody}>{c.body}</Text>
        </Card>
      ))}
    </ScreenShell>
  );
};

// 40. Nộp bản nháp
export const U40SubmitDraftScreen: React.FC = () => {
  const { goBack, showToast,selectedAssignmentId } = useNav();
  const [task,setTask]=useState<AssignmentRecord|null>(null);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  useEffect(()=>{if(!selectedAssignmentId)return;let active=true;api.assignments.get(selectedAssignmentId).then(result=>{if(active)setTask(result)}).catch(()=>{if(active)setError('Không tải được bài tập.')});return()=>{active=false}},[selectedAssignmentId]);
  return (
    <ScreenShell
      title="Nộp bản nháp"
      footer={
        <PrimaryButton
          title={busy?'Đang nộp...':'Nộp bài'}
          icon="checkmark"
          onPress={async()=>{if(!selectedAssignmentId)return;try{setBusy(true);await api.assignments.submit(selectedAssignmentId);showToast('Đã nộp bài');goBack()}catch{showToast('Không nộp được bài. Kiểm tra quyền ghi danh.')}finally{setBusy(false)}}}
        />
      }
    >
      {!!error&&<Text>{error}</Text>}
      <Text style={styles.h1}>{task?.title||'Chưa chọn bài tập'}</Text>
      <Text style={styles.sub}>{task?.dueAt?`Hạn nộp ${new Date(task.dueAt).toLocaleString('vi-VN')}`:'Chưa có hạn nộp'}</Text>

      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => showToast('Nộp tệp đính kèm chưa có API lưu trữ.')}
        style={styles.dropzone}
      >
        <Ionicons name="cloud-upload-outline" size={28} color={COLORS.primary} />
        <Text style={styles.dropzoneText}>Chọn tệp hoặc kéo thả vào đây</Text>
      </TouchableOpacity>

      <Card>
        <View style={styles.rowBetween}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Ionicons name="document-attach-outline" size={20} color={COLORS.primary} />
            <View>
              <Text style={styles.rowTitle}>Chưa có tệp đính kèm</Text>
              <Text style={styles.sub}>Bài nộp sẽ ghi nhận trạng thái trên máy chủ.</Text>
            </View>
          </View>
          <PillBadge label="Chưa có tệp" tone="gray" />
        </View>
      </Card>

      <InputField
        label="Ghi chú cho nhóm"
        defaultValue="Bản nháp đã nối đủ luồng chính"
        icon="chatbubble-ellipses-outline"
      />

      <Card style={{ paddingVertical: 8 }}>
        <CheckboxRow label="Thông báo cho trưởng nhóm duyệt" defaultChecked />
      </Card>
    </ScreenShell>
  );
};

// 41. Modal xác nhận xóa công việc
export const U41DeleteTaskModalScreen: React.FC = () => {
  const { goBack, navigate, showToast,selectedAssignmentId } = useNav();
  return (
    <ConfirmModalOverlay
      backdrop={<U07TaskDetailScreen />}
      icon="trash-outline"
      title="Xóa công việc?"
      message="Việc Dựng Prototype Low-fi và 2 việc con sẽ bị xóa vĩnh viễn, không thể khôi phục."
      confirmLabel="Xóa"
      onCancel={goBack}
      onConfirm={async()=>{if(!selectedAssignmentId)return;try{await api.assignments.remove(selectedAssignmentId);showToast('Đã xóa bài tập');navigate('u43_my_tasks')}catch{showToast('Không xóa được bài tập hoặc bạn không có quyền.')}}}
    />
  );
};

// 42. Bộ lọc
export const U42TaskFilterScreen: React.FC = () => {
  const { goBack, showToast,taskDeadlineFilter,setTaskDeadlineFilter } = useNav();
  const [deadline, setDeadline] = useState<'Hôm nay'|'Tuần này'|'Tất cả'>(taskDeadlineFilter);
  return (
    <ScreenShell
      title="Bộ lọc"
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <SecondaryButton
            title="Đặt lại"
            style={{ flex: 1 }}
            onPress={() => {setDeadline('Tất cả');setTaskDeadlineFilter('Tất cả');showToast('Đã đặt lại bộ lọc')}}
          />
          <PrimaryButton
            title="Áp dụng"
            style={{ flex: 1 }}
            onPress={() => {
              setTaskDeadlineFilter(deadline);showToast('Đã áp dụng bộ lọc');
              goBack();
            }}
          />
        </View>
      }
    >
      <Card><Text>Trạng thái được lọc bằng các tab trên màn Việc của tôi. Bài tập hiển thị theo tài khoản đã đăng nhập.</Text></Card>

      <SectionHeader title="Hạn chót" />
      <SegmentedTabs items={['Hôm nay', 'Tuần này', 'Tất cả']} active={deadline} onChange={value=>setDeadline(value as 'Hôm nay'|'Tuần này'|'Tất cả')} />
    </ScreenShell>
  );
};

// 43. Việc của tôi
export const U43MyTasksScreen: React.FC = () => {
  const { navigate,setSelectedAssignmentId,taskDeadlineFilter } = useNav();
  const [now]=useState(()=>Date.now());
  const [tab, setTab] = useState('Cần làm');
  const [tasks,setTasks]=useState<AssignmentRecord[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{let active=true;api.assignments.list().then(result=>{if(active)setTasks(result.items)}).catch(()=>{if(active)setError('Không tải được bài tập.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  return (
    <ScreenShell
      title="Việc của tôi"
      userTab="groups"
      footer={
        <SecondaryButton
          title="+ Thêm việc cá nhân"
          onPress={() => navigate('u06_add_task')}
        />
      }
    >
      <SegmentedTabs items={['Cần làm', 'Đang làm', 'Đã xong']} active={tab} onChange={setTab} />
      {loading&&<Text>Đang tải bài tập...</Text>}{!!error&&<Text>{error}</Text>}
      {tasks.filter(task=>(tab==='Đang làm'?task.submissionStatus==='draft':tab==='Đã xong'?task.submissionStatus==='submitted':!task.submissionStatus)&&(taskDeadlineFilter==='Tất cả'||(task.dueAt&&new Date(task.dueAt).getTime()<=now+(taskDeadlineFilter==='Hôm nay'?86400000:7*86400000)))).map((t) => (
        <Card key={t.id} tone="amber" onPress={() => {setSelectedAssignmentId(t.id);navigate('u07_task_detail')}}>
          <View style={styles.rowBetween}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
              <Ionicons name="calendar-outline" size={20} color={COLORS.warning} />
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{t.title}</Text>
                <Text style={styles.sub}>{t.dueAt?`Hạn ${new Date(t.dueAt).toLocaleString('vi-VN')}`:'Chưa có hạn nộp'}</Text>
              </View>
            </View>
            <PillBadge label={t.submissionStatus==='submitted'?'Đã nộp':t.submissionStatus==='draft'?'Đang làm':'Chưa nộp'} tone="blue" />
          </View>
        </Card>
      ))}
      {!loading&&!error&&tasks.length===0&&<Text>Chưa có bài tập.</Text>}
    </ScreenShell>
  );
};

const styles = StyleSheet.create({
  label: { fontSize: 12.5, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 6 },
  h1: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  sub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  commentBody: { fontSize: 13.5, color: COLORS.textSecondary, marginTop: 6 },
  commentBar: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  commentInput: {
    flex: 1,
    height: 44,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 16,
    fontSize: 14,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropzone: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.primary,
    borderRadius: RADII.md,
    backgroundColor: COLORS.primarySoft,
    paddingVertical: 24,
    alignItems: 'center',
    marginVertical: SPACING.md,
  },
  dropzoneText: { fontSize: 13.5, fontWeight: '600', color: COLORS.primary, marginTop: 8 },
});
