import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View , Ionicons } from '../../theme/themed-native';
import {
  Card,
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
import { COLORS, SPACING } from '../../theme/tokens';
import { api, ScheduleItem, type GradeRecord, type QuizRecord } from '../../services/api';

// 25. Thời khóa biểu (Tháng)
export const U25ScheduleMonthScreen: React.FC = () => {
  const { navigate,setSelectedScheduleItem } = useNav();
  const [today] = useState(() => new Date());
  const [selected, setSelected] = useState(today.getDate());
  const [items, setItems] = useState<ScheduleItem[]>([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const first = new Date(today.getFullYear(),today.getMonth(),1);
  const offset = (first.getDay()+6)%7;
  const weeks = Array.from({length:Math.ceil((offset+new Date(today.getFullYear(),today.getMonth()+1,0).getDate())/7)},(_,wi)=>Array.from({length:7},(_,di)=>new Date(today.getFullYear(),today.getMonth(),1+wi*7+di-offset)));
  const eventDays = new Set(items.map(item=>new Date(item.startsAt).getDate()));
  useEffect(()=>{let active=true;const from=new Date(today.getFullYear(),today.getMonth(),1);const to=new Date(today.getFullYear(),today.getMonth()+1,1);api.schedule.list(from.toISOString(),to.toISOString()).then(result=>{if(active)setItems(result.items)}).catch(()=>{if(active)setError('Không tải được lịch tháng.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[today]);

  return (
    <ScreenShell title="Thời khóa biểu" userTab="schedule">
      <SegmentedTabs
        items={['Tuần', 'Tháng']}
        active="Tháng"
        onChange={(v) => {
          if (v === 'Tuần') navigate('u04_schedule_week');
        }}
      />

      <Card>
        <View style={styles.calHeader}>
          {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => (
            <Text key={d} style={styles.calHeadText}>
              {d}
            </Text>
          ))}
        </View>
        {weeks.map((wk, wi) => (
          <View key={wi} style={styles.calRow}>
            {wk.map((date, di) => {
              const day=date.getDate();
              const isOut = date.getMonth()!==today.getMonth();
              const isSel = !isOut && day === selected;
              return (
                <TouchableOpacity
                  key={`${wi}-${di}`}
                  onPress={() => !isOut && setSelected(day)}
                  style={[styles.calCell, isSel && styles.calCellActive]}
                >
                  <Text
                    style={[
                      styles.calCellText,
                      isOut && { color: '#CBD5E1' },
                      isSel && { color: '#FFFFFF', fontWeight: '700' },
                    ]}
                  >
                    {day}
                  </Text>
                  {!isOut && eventDays.has(day) && (
                    <View style={[styles.calDot, isSel && { backgroundColor: '#FFFFFF' }]} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </Card>

      <SectionHeader title={`${selected}/${today.getMonth()+1}`} />
      {loading && <Text>Đang tải lịch tháng...</Text>}
      {!!error && <Text>{error}</Text>}
      {items.filter(item=>new Date(item.startsAt).getDate()===selected).map(item=><Card key={item.id} tone="blue" onPress={() => {setSelectedScheduleItem(item);navigate('u26_class_detail')}}>
        <View style={styles.rowBetween}>
          <View style={styles.rowIconLeft}>
            <View style={[styles.iconBox, { backgroundColor: '#FFFFFF' }]}>
              <Ionicons name="calendar-outline" size={18} color={COLORS.primary} />
            </View>
            <View>
              <Text style={styles.rowTitle}>{item.title}{item.location?` · ${item.location}`:''}</Text>
              <Text style={styles.rowSubtitle}>{new Date(item.startsAt).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})} – {new Date(item.endsAt).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})}</Text>
            </View>
          </View>
          <PillBadge label={item.source==='personal'?'Cá nhân':'Lớp học'} tone="blue" />
        </View>
      </Card>)}
    </ScreenShell>
  );
};

// 26. Chi tiết buổi học
export const U26ClassDetailScreen: React.FC = () => {
  const { navigate, showToast,selectedScheduleItem } = useNav();
  const [notes,setNotes]=useState<Record<string,{body:string;remind:boolean}>>({});const [body,setBody]=useState('');const [remind,setRemind]=useState(false);const [loading,setLoading]=useState(true);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  useEffect(()=>{if(!selectedScheduleItem)return;let active=true;api.preferences.get().then(result=>{if(active){const all=result.sessionNotes||{};setNotes(all);setBody(all[selectedScheduleItem.id]?.body||'');setRemind(all[selectedScheduleItem.id]?.remind||false)}}).catch(()=>{if(active)setError('Không tải được ghi chú buổi học.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[selectedScheduleItem]);
  const save=async()=>{if(!selectedScheduleItem)return;try{setBusy(true);await api.preferences.save({sessionNotes:{...notes,[selectedScheduleItem.id]:{body,remind}}});showToast('Đã lưu ghi chú buổi học')}catch{setError('Không lưu được ghi chú.')}finally{setBusy(false)}};
  return (
    <ScreenShell
      title="Chi tiết buổi học"
      footer={
        <View style={{ gap: 10 }}>
          <SecondaryButton title={busy?'Đang lưu...':'Lưu ghi chú'} onPress={save}/>
          <PrimaryButton
            title="Mở kho tài liệu môn"
            icon="folder-open-outline"
            onPress={() => navigate('u44_lecture_slides')}
          />
          <SecondaryButton
            title="Thêm vào lịch cá nhân"
            onPress={() => {
              showToast('Điền lịch cá nhân để lưu');
              navigate('u27_add_personal_event');
            }}
          />
        </View>
      }
    >
      {loading&&!!selectedScheduleItem&&<Text>Đang tải ghi chú...</Text>}{!!error&&<Text>{error}</Text>}
      <Text style={styles.h1}>{selectedScheduleItem?.title||'Chưa chọn buổi học'}</Text>
      <KeyValueTable
        rows={[
          { label: 'Bắt đầu', value: selectedScheduleItem?new Date(selectedScheduleItem.startsAt).toLocaleString('vi-VN'):'—' },
          { label: 'Kết thúc', value: selectedScheduleItem?new Date(selectedScheduleItem.endsAt).toLocaleString('vi-VN'):'—' },
          { label: 'Phòng học', value: selectedScheduleItem?.location||'—' },
          { label: 'Loại', value: selectedScheduleItem?.source==='personal'?'Cá nhân':'Lớp học' },
        ]}
      />
      <InputField
        label="Ghi chú buổi học"
        multiline
        value={body}
        onChangeText={setBody}
        placeholder="Chưa có ghi chú"
        icon="document-text-outline"
      />
      <Card>
        <ToggleRow icon="notifications-outline" title="Ghi nhớ nhắc trước 15 phút" value={remind} onValueChange={setRemind} />
      </Card>
    </ScreenShell>
  );
};

// 27. Thêm lịch cá nhân
export const U27AddPersonalEventScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  const [repeat, setRepeat] = useState('Không');
  const [title,setTitle]=useState('');
  const [date,setDate]=useState(new Date().toISOString().slice(0,10));
  const [start,setStart]=useState('14:00');
  const [end,setEnd]=useState('15:30');
  const [location,setLocation]=useState('');
  const [remindBefore,setRemindBefore]=useState(true);
  const [saving,setSaving]=useState(false);
  const save=async()=>{try{setSaving(true);const startsAt=new Date(`${date}T${start}:00`);const endsAt=new Date(`${date}T${end}:00`);if(!title.trim()||Number.isNaN(startsAt.getTime())||endsAt<=startsAt)throw Error('invalid');await api.schedule.createEvent({title,startsAt:startsAt.toISOString(),endsAt:endsAt.toISOString(),location:location.trim()||undefined});await api.preferences.save({scheduleReminders:{classes:true,exams:true,deadlines:true,advanceMinutes:remindBefore?30:0}}).catch(()=>undefined);showToast('Đã lưu lịch cá nhân');goBack()}catch{showToast('Không lưu được lịch. Kiểm tra tiêu đề và thời gian.')}finally{setSaving(false)}};
  return (
    <ScreenShell
      title="Thêm lịch cá nhân"
      footer={
        <PrimaryButton
          title={saving?'Đang lưu...':'Lưu lịch'}
          icon="checkmark"
          onPress={save}
        />
      }
    >
      <InputField label="Tiêu đề" value={title} onChangeText={setTitle} icon="create-outline" />
      <InputField label="Ngày (YYYY-MM-DD)" value={date} onChangeText={setDate} icon="calendar-outline" />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <InputField label="Bắt đầu" value={start} onChangeText={setStart} icon="time-outline" />
        </View>
        <View style={{ flex: 1 }}>
          <InputField label="Kết thúc" value={end} onChangeText={setEnd} icon="time-outline" />
        </View>
      </View>
      <InputField label="Địa điểm" value={location} onChangeText={setLocation} placeholder="VD: Thư viện tầng 2" icon="location-outline" />
      <Text style={{ fontSize: 12.5, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 6 }}>
        Lặp lại
      </Text>
      <SegmentedTabs items={['Không', 'Hàng tuần', 'Hàng ngày']} active={repeat} onChange={setRepeat} />
      <Card>
        <ToggleRow icon="notifications-outline" title="Nhắc trước 30 phút" value={remindBefore} onValueChange={setRemindBefore} />
      </Card>
    </ScreenShell>
  );
};

// 28. Lịch thi
export const U28ExamsScreen: React.FC = () => {
  const { navigate,setSelectedQuizId } = useNav();
  const [tab, setTab] = useState('Sắp tới');
  const [quizzes,setQuizzes]=useState<QuizRecord[]>([]);
  const [grades,setGrades]=useState<GradeRecord[]>([]);
  const [courses,setCourses]=useState<{id:string;title:string}[]>([]);
  const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  const [now]=useState(()=>Date.now());
  useEffect(()=>{let active=true;Promise.all([api.quizzes.list(),api.grades.list(),api.courses.list()]).then(([q,g,c])=>{if(active){setQuizzes(q.items);setGrades(g.items);setCourses(c.items)}}).catch(()=>{if(active)setError('Không tải được bài kiểm tra hoặc bảng điểm.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  const visible=quizzes.filter(q=>tab==='Sắp tới'?(!q.closesAt||new Date(q.closesAt).getTime()>=now):Boolean(q.closesAt&&new Date(q.closesAt).getTime()<now));
  return (
    <ScreenShell title="Lịch thi" userTab="schedule">
      <SegmentedTabs items={['Sắp tới', 'Đã thi']} active={tab} onChange={setTab} />
      {loading&&<Text>Đang tải bài kiểm tra...</Text>}{!!error&&<Text>{error}</Text>}
      {!loading&&!error&&visible.length===0&&<Text>Chưa có bài kiểm tra trong mục này.</Text>}
      {visible.map(q=><Card key={q.id} tone="amber" onPress={()=>{setSelectedQuizId(q.id);navigate('u29_exam_detail')}}><View style={styles.rowBetween}><View style={styles.rowIconLeft}><View style={[styles.iconBox,{backgroundColor:'#FFFFFF'}]}><Ionicons name="server-outline" size={18} color={COLORS.warning}/></View><View><Text style={styles.rowTitle}>{courses.find(c=>c.id===q.courseId)?.title||'Môn học'} · {q.title}</Text><Text style={styles.rowSubtitle}>{q.opensAt?new Date(q.opensAt).toLocaleString('vi-VN'):'Chưa đặt ngày mở'} · {q.closesAt?new Date(q.closesAt).toLocaleString('vi-VN'):'Chưa đặt hạn'}</Text></View></View><PillBadge label={q.closesAt&&new Date(q.closesAt).getTime()<now?'Đã đóng':'Sắp tới'} tone="amber"/></View></Card>)}
      <SectionHeader title="Bảng điểm đã công bố" />
      {grades.length===0&&!loading&&!error&&<Text>Chưa có điểm được công bố.</Text>}
      {grades.map(g=><Card key={g.id}><ListRow icon="ribbon-outline" title={`${courses.find(c=>c.id===g.courseId)?.title||'Môn học'} · ${g.category}`} subtitle={g.publishedAt?new Date(g.publishedAt).toLocaleDateString('vi-VN'):'—'} badge={{label:`${g.score}/100`,tone:'blue'}} onPress={()=>{const quiz=quizzes.find(q=>q.courseId===g.courseId&&q.title===g.category);if(quiz){setSelectedQuizId(quiz.id);navigate('u29_exam_detail')}}}/></Card>)}
    </ScreenShell>
  );
};

// 29. Chi tiết lịch thi
export const U29ExamDetailScreen: React.FC = () => {
  const { showToast,selectedQuizId } = useNav();
  const [quiz,setQuiz]=useState<QuizRecord|null>(null);const [grades,setGrades]=useState<GradeRecord[]>([]);const [answer,setAnswer]=useState('');const [loading,setLoading]=useState(true);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  useEffect(()=>{if(!selectedQuizId)return;let active=true;Promise.all([api.quizzes.get(selectedQuizId),api.grades.list()]).then(([q,g])=>{if(active){setQuiz(q);setGrades(g.items)}}).catch(()=>{if(active)setError('Không tải được chi tiết bài kiểm tra.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[selectedQuizId]);
  const grade=grades.find(g=>g.courseId===quiz?.courseId&&g.category===quiz?.title);
  return (
    <ScreenShell
      title="Chi tiết lịch thi"
      footer={
        <PrimaryButton
          title={busy?'Đang nộp...':'Nộp bài kiểm tra'}
          onPress={async()=>{if(!quiz||!answer.trim()||busy){showToast('Nhập câu trả lời trước khi nộp.');return}try{setBusy(true);await api.quizzes.attempt(quiz.id,{response:answer.trim()});showToast('Đã lưu bài làm trên máy chủ')}catch{showToast('Không nộp được bài kiểm tra. Kiểm tra thời gian và quyền truy cập.')}finally{setBusy(false)}}}
        />
      }
    >
      {loading&&!!selectedQuizId&&<Text>Đang tải bài kiểm tra...</Text>}{!selectedQuizId&&<Text>Chưa chọn bài kiểm tra.</Text>}{!!error&&<Text>{error}</Text>}
      <Text style={styles.h1}>{quiz?.title||'Bài kiểm tra'}</Text>
      <KeyValueTable
        rows={[
          { label: 'Ngày mở', value: quiz?.opensAt?new Date(quiz.opensAt).toLocaleString('vi-VN'):'Chưa đặt' },
          { label: 'Hạn nộp', value: quiz?.closesAt?new Date(quiz.closesAt).toLocaleString('vi-VN'):'Chưa đặt' },
          { label: 'Điểm công bố', value: grade?`${grade.score}/100`:'Chưa công bố' },
        ]}
      />
      <InputField label="Câu trả lời" multiline value={answer} onChangeText={setAnswer} placeholder="Nhập bài làm để lưu lần nộp cơ bản" />
      <Text style={{fontSize:12,color:COLORS.textMuted}}>Ngân hàng câu hỏi và chấm điểm tự động đang dùng contract cơ bản.</Text>
    </ScreenShell>
  );
};

// 30. Nhắc lịch học & thi
export const U30ScheduleRemindersScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  const [remindAt, setRemindAt] = useState('15 phút');
  const [classes,setClasses]=useState(true);const [exams,setExams]=useState(true);const [deadlines,setDeadlines]=useState(true);const [loading,setLoading]=useState(true);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  useEffect(()=>{let active=true;api.preferences.get().then(result=>{if(active&&result.scheduleReminders){setClasses(result.scheduleReminders.classes);setExams(result.scheduleReminders.exams);setDeadlines(result.scheduleReminders.deadlines);setRemindAt(result.scheduleReminders.advanceMinutes===60?'1 giờ':result.scheduleReminders.advanceMinutes===30?'30 phút':'15 phút')}}).catch(()=>{if(active)setError('Không tải được cài đặt nhắc lịch.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  const save=async()=>{try{setBusy(true);await api.preferences.save({scheduleReminders:{classes,exams,deadlines,advanceMinutes:remindAt==='1 giờ'?60:remindAt==='30 phút'?30:15}});showToast('Đã lưu cài đặt nhắc lịch');goBack()}catch{setError('Không lưu được cài đặt nhắc lịch.')}finally{setBusy(false)}};
  return (
    <ScreenShell
      title="Nhắc lịch học & thi"
      footer={
        <PrimaryButton
          title={busy?'Đang lưu...':'Lưu cài đặt'}
          icon="checkmark"
          onPress={save}
        />
      }
    >
      {loading&&<Text>Đang tải cài đặt...</Text>}{!!error&&<Text>{error}</Text>}
      <Card><ToggleRow icon="notifications-outline" title="Nhắc buổi học" value={classes} onValueChange={setClasses}/><ToggleRow icon="calendar-outline" iconColor={COLORS.warning} title="Nhắc lịch thi" value={exams} onValueChange={setExams}/><ToggleRow icon="flag-outline" iconColor={COLORS.success} title="Nhắc hạn nộp bài" value={deadlines} onValueChange={setDeadlines}/></Card>

      <SectionHeader title="Thời điểm nhắc" />
      <SegmentedTabs items={['15 phút', '30 phút', '1 giờ']} active={remindAt} onChange={setRemindAt} />

      <SectionHeader title="Kênh nhận thông báo" />
      <Card><Text>Push, email và SMS chưa có adapter gửi; tùy chọn được lưu để dùng sau.</Text></Card>
    </ScreenShell>
  );
};

const styles = StyleSheet.create({
  h1: { fontSize: 19, fontWeight: '800', color: COLORS.text, marginBottom: SPACING.md },
  calHeader: { flexDirection: 'row', marginBottom: 8 },
  calHeadText: { flex: 1, textAlign: 'center', fontSize: 12, fontWeight: '700', color: COLORS.textMuted },
  calRow: { flexDirection: 'row', marginBottom: 4 },
  calCell: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calCellActive: { backgroundColor: COLORS.primary },
  calCellText: { fontSize: 13.5, fontWeight: '600', color: COLORS.text },
  calDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: COLORS.primary, marginTop: 2 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowIconLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  iconBox: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  rowSubtitle: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
});
