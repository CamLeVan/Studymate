import React, { useEffect, useState } from 'react';
import { Text, View } from '../../theme/themed-native';
import {
  Card,
  DangerOutlineButton,
  InputField,
  KeyValueTable,
  ListRow,
  PrimaryButton,
  ScreenShell,
  SecondaryButton,
  SectionHeader,
  SegmentedTabs,
  SelectField,
} from '../../components/ui';
import { useNav } from '../../navigation/NavigationContext';
import { COLORS } from '../../theme/tokens';
import { api, type ClassSection, type Course, type ManagedUser } from '../../services/api';

// 74. Quản lý môn học
export const A74CoursesListScreen: React.FC = () => {
  const { navigate,setSelectedCourseId } = useNav();
  const [term, setTerm] = useState('HK1 2026-27');
  const [query,setQuery]=useState('');
  const [courses,setCourses]=useState<Course[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  useEffect(()=>{let active=true;api.courses.adminList().then(result=>{if(active)setCourses(result.items)}).catch(()=>{if(active)setError('Không tải được môn học.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  return (
    <ScreenShell
      title="Quản lý môn học"
      showBack={false}
      isAdmin
      adminTab="academic"
      footer={
        <PrimaryButton
          title="+ Thêm môn học"
          onPress={() => {setSelectedCourseId('');navigate('a75_add_course')}}
        />
      }
    >
      <InputField placeholder="Tìm môn học, mã môn..." icon="search-outline" value={query} onChangeText={setQuery} />
      <SegmentedTabs items={['HK1 2026-27', 'HK2 2025-26']} active={term} onChange={setTerm} />
      {loading && <Text>Đang tải môn học...</Text>}
      {!!error && <Text>{error}</Text>}
      <Card>
        {courses.filter(course=>`${course.code} ${course.title}`.toLowerCase().includes(query.toLowerCase())).map(course=><ListRow key={course.id} icon="book-outline" title={`${course.title} (${course.code})`} subtitle={`${course.credits} TC`} badge={{label:course.status==='active'?'Đang mở':'Đã lưu trữ',tone:'blue'}} onPress={()=>{setSelectedCourseId(course.id);navigate('a76_course_detail_admin')}}/>)}
      </Card>
    </ScreenShell>
  );
};

// 75. Thêm môn học
export const A75AddCourseScreen: React.FC = () => {
  const { goBack, showToast,selectedCourseId } = useNav();
  const [code,setCode]=useState('');const [title,setTitle]=useState('');const [credits,setCredits]=useState('3');const [term,setTerm]=useState('HK1 26-27');const [description,setDescription]=useState('');const [saving,setSaving]=useState(false);
  useEffect(()=>{if(!selectedCourseId)return;let active=true;api.courses.get(selectedCourseId).then(course=>{if(active){setCode(course.code);setTitle(course.title);setCredits(String(course.credits));setTerm(course.term||'HK1 26-27');setDescription(course.description)}}).catch(()=>showToast('Không tải được môn học.'));return()=>{active=false}},[selectedCourseId,showToast]);
  const save=async()=>{try{setSaving(true);const payload={code:code.trim(),title:title.trim(),credits:Number(credits),term:term.trim()||'HK1 26-27',description};if(!payload.code||!payload.title||!Number.isInteger(payload.credits)||payload.credits<1)throw Error('invalid');if(selectedCourseId)await api.courses.update(selectedCourseId,payload);else await api.courses.create(payload);showToast('Đã lưu môn học');goBack()}catch{showToast('Không lưu được môn học. Kiểm tra dữ liệu hoặc quyền quản trị.')}finally{setSaving(false)}};
  return (
    <ScreenShell
      title="Thêm môn học"
      isAdmin
      footer={
        <PrimaryButton
          title={saving?'Đang lưu...':'Lưu môn học'}
          icon="checkmark"
          onPress={save}
        />
      }
    >
      <InputField label="Mã môn" value={code} onChangeText={setCode} icon="barcode-outline" />
      <InputField label="Tên môn học" value={title} onChangeText={setTitle} icon="book-outline" />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <InputField label="Số tín chỉ" value={credits} onChangeText={setCredits} icon="layers-outline" />
        </View>
        <View style={{ flex: 1 }}>
          <InputField label="Học kỳ" value={term} onChangeText={setTerm} icon="calendar-outline" />
        </View>
      </View>
      <SelectField label="Khoa phụ trách" value="Khoa học Máy tính" icon="business-outline" />
      <InputField
        label="Mô tả"
        multiline
        value={description}
        onChangeText={setDescription}
      />
    </ScreenShell>
  );
};

// 76. Chi tiết môn học Admin
export const A76CourseDetailAdminScreen: React.FC = () => {
  const { navigate, showToast,selectedCourseId } = useNav();
  const [tab, setTab] = useState('Tổng quan');
  const [course,setCourse]=useState<Course|null>(null);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{if(!selectedCourseId)return;let active=true;api.courses.get(selectedCourseId).then(result=>{if(active)setCourse(result)}).catch(()=>{if(active)setError('Không tải được môn học.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[selectedCourseId]);
  return (
    <ScreenShell
      title={course?.title||'Chi tiết môn học'}
      isAdmin
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <DangerOutlineButton
            title="Xóa môn"
            style={{ flex: 1 }}
            onPress={async()=>{if(!selectedCourseId)return;try{await api.courses.remove(selectedCourseId);showToast('Đã xóa môn học');navigate('a74_courses_list')}catch{showToast('Không xóa được môn học.')}}}
          />
          <PrimaryButton
            title="Chỉnh sửa"
            style={{ flex: 1 }}
            onPress={() => navigate('a75_add_course')}
          />
        </View>
      }
    >
      {loading && <Text>Đang tải môn học...</Text>}
      {!!error && <Text>{error}</Text>}
      <SegmentedTabs
        items={['Tổng quan', 'Lớp', 'Tài liệu']}
        active={tab}
        onChange={(t) => {
          setTab(t);
          if (t === 'Lớp') navigate('a78_class_sections');
          if (t === 'Tài liệu') navigate('a85_admin_docs');
        }}
      />
      <KeyValueTable
        rows={[
          { label: 'Mã môn', value: course?.code||'—' },
          { label: 'Số tín chỉ', value: String(course?.credits??0) },
          { label: 'Mô tả', value: course?.description||'—' },
          { label: 'Trạng thái', value: course?.status||'—' },
        ]}
      />
      <SectionHeader
        title="Lớp học phần"
        actionLabel="Gán giảng viên"
        onAction={() => navigate('a77_assign_lecturer')}
      />
      <Card><ListRow icon="people-outline" title="Xem lớp học phần" onPress={() => navigate('a78_class_sections')}/></Card>
    </ScreenShell>
  );
};

// 77. Gán giảng viên
export const A77AssignLecturerScreen: React.FC = () => {
  const { goBack, showToast,selectedSectionId } = useNav();
  const [lecturers,setLecturers]=useState<ManagedUser[]>([]);const [section,setSection]=useState<ClassSection|null>(null);const [lecturerId,setLecturerId]=useState('');const [loading,setLoading]=useState(true);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  useEffect(()=>{if(!selectedSectionId)return;let active=true;Promise.all([api.admin.users(),api.sections.get(selectedSectionId)]).then(([u,s])=>{if(active){setLecturers(u.items.filter(user=>user.roles.includes('lecturer')));setSection(s);setLecturerId(s.lecturerId||'')}}).catch(()=>{if(active)setError('Không tải được lớp học phần hoặc giảng viên.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[selectedSectionId]);
  const save=async()=>{if(!section||!lecturerId){setError('Chọn giảng viên và lớp học phần.');return}try{setBusy(true);await api.sections.assign(section.id,lecturerId);showToast('Đã phân công giảng viên');goBack()}catch{setError('Không phân công được giảng viên.')}finally{setBusy(false)}};
  return (
    <ScreenShell
      title="Gán giảng viên"
      isAdmin
      footer={
        <PrimaryButton
          title={busy?'Đang gán...':'Xác nhận gán'}
          icon="checkmark"
          onPress={save}
        />
      }
    >
      {loading&&!!selectedSectionId&&<Text>Đang tải giảng viên...</Text>}{!selectedSectionId&&<Text>Chưa chọn lớp học phần.</Text>}{!!error&&<Text>{error}</Text>}
      <Text>{section?.code||'—'}</Text>
      <Card>
        {lecturers.map(user=><ListRow key={user.id} icon="person-outline" title={user.email} subtitle={user.status} badge={lecturerId===user.id?{label:'Đã chọn',tone:'blue'}:undefined} onPress={()=>setLecturerId(user.id)}/>)}
      </Card>
    </ScreenShell>
  );
};

// 78. Lớp học phần
export const A78ClassSectionsScreen: React.FC = () => {
  const { navigate,selectedCourseId,setSelectedSectionId,showToast } = useNav();
  const [tab, setTab] = useState('Đang mở');
  const [sections,setSections]=useState<ClassSection[]>([]);const [courses,setCourses]=useState<Course[]>([]);const [courseId,setCourseId]=useState(selectedCourseId);const [code,setCode]=useState('');const [capacity,setCapacity]=useState('45');const [loading,setLoading]=useState(true);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  const [editing,setEditing]=useState<ClassSection|null>(null);const [editCode,setEditCode]=useState('');const [editCapacity,setEditCapacity]=useState('');
  useEffect(()=>{let active=true;Promise.all([api.sections.list(),api.courses.adminList()]).then(([s,c])=>{if(active){setSections(s.items);setCourses(c.items);if(!courseId)setCourseId(c.items[0]?.id||'')}}).catch(()=>{if(active)setError('Không tải được lớp học phần.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[courseId]);
  const create=async()=>{try{setBusy(true);setError('');const item=await api.sections.create({courseId,code:code.trim(),capacity:Number(capacity)});setSections(current=>[...current,item]);setCode('');showToast('Đã tạo lớp học phần')}catch{setError('Không tạo được lớp học phần. Kiểm tra mã lớp, môn học và sức chứa.')}finally{setBusy(false)}};
  const update=async(status:'open'|'closed')=>{if(!editing)return;try{setBusy(true);setError('');const item=await api.sections.update(editing.id,{code:editCode.trim(),capacity:Number(editCapacity),status});setSections(current=>current.map(section=>section.id===item.id?item:section));setEditing(item);showToast('Đã cập nhật lớp học phần')}catch{setError('Không cập nhật được lớp học phần. Kiểm tra mã lớp và sức chứa.')}finally{setBusy(false)}};
  const visible=sections.filter(item=>(!courseId||item.courseId===courseId)&&(tab==='Tất cả'||(tab==='Đang mở'?item.status==='open':item.status==='closed')));
  return (
    <ScreenShell
      title="Lớp học phần"
      isAdmin
      adminTab="academic"
      footer={
        <PrimaryButton
          title={busy?'Đang tạo...':'+ Tạo lớp học phần'}
          onPress={create}
        />
      }
    >
      <SegmentedTabs items={['Tất cả', 'Đang mở', 'Đã đóng']} active={tab} onChange={setTab} />
      {loading&&<Text>Đang tải lớp học phần...</Text>}{!!error&&<Text>{error}</Text>}
      <SelectField label="Môn học" value={courses.find(course=>course.id===courseId)?.title||'Chưa chọn môn'} onPress={()=>{const next=(courses.findIndex(course=>course.id===courseId)+1)%courses.length;if(courses[next])setCourseId(courses[next].id)}} icon="book-outline"/>
      <InputField label="Mã lớp" value={code} onChangeText={setCode} icon="school-outline"/>
      <InputField label="Sức chứa" value={capacity} onChangeText={setCapacity} icon="people-outline"/>
      <Card>
        {visible.map(item=><ListRow key={item.id} icon="school-outline" title={`${item.code} · ${courses.find(course=>course.id===item.courseId)?.code||'—'}`} subtitle={`${item.capacity} chỗ · ${item.lecturerId?'Đã gán giảng viên':'Chưa gán giảng viên'}`} badge={{label:item.status==='open'?'Đang mở':'Đã đóng',tone:item.status==='open'?'blue':'gray'}} onPress={()=>{setEditing(item);setEditCode(item.code);setEditCapacity(String(item.capacity))}}/>)}
      </Card>
      {editing&&<Card><Text>Chỉnh sửa {editing.code}</Text><InputField label="Mã lớp" value={editCode} onChangeText={setEditCode} icon="school-outline"/><InputField label="Sức chứa" value={editCapacity} onChangeText={setEditCapacity} icon="people-outline"/><PrimaryButton title={busy?'Đang lưu...':'Lưu thay đổi'} onPress={()=>update(editing.status)}/><SecondaryButton title={editing.status==='open'?'Đóng lớp':'Mở lại lớp'} onPress={()=>update(editing.status==='open'?'closed':'open')}/><SecondaryButton title="Gán giảng viên" onPress={()=>{setSelectedSectionId(editing.id);navigate('a77_assign_lecturer')}}/></Card>}
    </ScreenShell>
  );
};

// 79. Thời khóa biểu Admin
export const A79AdminScheduleScreen: React.FC = () => {
  const { navigate,setSelectedScheduleItem } = useNav();
  const [tab, setTab] = useState('Tuần');
  const [items,setItems]=useState<import('../../services/api').ScheduleItem[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');const [today]=useState(()=>new Date());
  useEffect(()=>{let active=true;const from=new Date(today);const to=new Date(today);to.setDate(to.getDate()+(tab==='Tuần'?7:30));api.schedule.adminList(from.toISOString(),to.toISOString()).then(result=>{if(active)setItems(result.items)}).catch(()=>{if(active)setError('Không tải được lịch học quản trị.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[tab,today]);
  return (
    <ScreenShell
      title="Thời khóa biểu"
      isAdmin
      adminTab="academic"
      footer={
        <PrimaryButton
          title="+ Thêm buổi học"
          onPress={() => {setSelectedScheduleItem(null);navigate('a80_add_session')}}
        />
      }
    >
      <SegmentedTabs items={['Tuần', 'Tháng']} active={tab} onChange={setTab} />
      {loading&&<Text>Đang tải lịch học...</Text>}{!!error&&<Text>{error}</Text>}
      <Text style={{ fontSize: 13.5, fontWeight: '700', color: COLORS.text, marginBottom: 10 }}>{tab==='Tuần'?'7':'30'} ngày tới</Text>
      <Card>
        {!loading&&!error&&items.length===0&&<Text>Chưa có buổi học trong khoảng này.</Text>}
        {items.map(item=><ListRow key={item.id} icon="calendar-outline" title={`${new Date(item.startsAt).toLocaleString('vi-VN')} · ${item.title}`} subtitle={`${item.location||'Chưa có phòng'} · ${item.courseId||'—'}`} onPress={()=>{setSelectedScheduleItem(item);navigate('a80_add_session')}}/>)}
      </Card>
    </ScreenShell>
  );
};

// 80. Thêm buổi học
export const A80AddSessionScreen: React.FC = () => {
  const { goBack, showToast,selectedScheduleItem } = useNav();
  const initial=selectedScheduleItem?.source==='course'?selectedScheduleItem:null;
  const localParts=(value:string|undefined)=>{const parsed=value?new Date(value):new Date();const pad=(part:number)=>String(part).padStart(2,'0');return {date:`${parsed.getFullYear()}-${pad(parsed.getMonth()+1)}-${pad(parsed.getDate())}`,time:`${pad(parsed.getHours())}:${pad(parsed.getMinutes())}`}};
  const [courses,setCourses]=useState<Course[]>([]);const [courseCode,setCourseCode]=useState('');const [title,setTitle]=useState(initial?.title||'');const [date,setDate]=useState(()=>localParts(initial?.startsAt).date);const [room,setRoom]=useState(initial?.location||'');const [start,setStart]=useState(()=>initial?localParts(initial.startsAt).time:'07:30');const [end,setEnd]=useState(()=>initial?localParts(initial.endsAt).time:'09:00');const [saving,setSaving]=useState(false);const [error,setError]=useState('');
  useEffect(()=>{let active=true;api.courses.adminList().then(result=>{if(active)setCourses(result.items)}).catch(()=>{if(active)setError('Không tải được danh sách môn học.')});return()=>{active=false}},[]);
  const editing=selectedScheduleItem?.source==='course'?selectedScheduleItem:null;
  const save=async()=>{try{setSaving(true);const course=courses.find(item=>item.code.toLowerCase()===courseCode.trim().toLowerCase());const startsAt=new Date(`${date}T${start}:00`);const endsAt=new Date(`${date}T${end}:00`);if((!editing&&!course)||!title.trim()||Number.isNaN(startsAt.getTime())||endsAt<=startsAt)throw Error('invalid');if(editing)await api.schedule.updateCourseSession(editing.id,{title:title.trim(),startsAt:startsAt.toISOString(),endsAt:endsAt.toISOString(),location:room});else await api.schedule.createCourseSession({courseId:course!.id,title:title.trim(),startsAt:startsAt.toISOString(),endsAt:endsAt.toISOString(),location:room});showToast('Đã lưu buổi học');goBack()}catch{showToast('Không lưu được buổi học. Kiểm tra môn và thời gian.')}finally{setSaving(false)}};
  const remove=async()=>{if(!editing)return;try{setSaving(true);await api.schedule.removeCourseSession(editing.id);showToast('Đã xóa buổi học');goBack()}catch{setError('Không xóa được buổi học.')}finally{setSaving(false)}};
  return (
    <ScreenShell
      title={editing?'Chỉnh sửa buổi học':'Thêm buổi học'}
      isAdmin
      footer={
        <View style={{gap:8}}><PrimaryButton title={saving?'Đang lưu...':'Lưu buổi học'} icon="checkmark" onPress={save}/>{editing&&<DangerOutlineButton title="Xóa buổi học" onPress={remove}/>}</View>
      }
    >
      {!!error&&<Text>{error}</Text>}
      {!editing&&<InputField label="Mã môn học" value={courseCode} onChangeText={setCourseCode} placeholder={courses.map(course=>course.code).join(', ')} icon="book-outline" />}
      <InputField label="Tên buổi học" value={title} onChangeText={setTitle} icon="people-outline" />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <InputField label="Ngày (YYYY-MM-DD)" value={date} onChangeText={setDate} icon="calendar-outline" />
        </View>
        <View style={{ flex: 1 }}>
          <InputField label="Phòng" value={room} onChangeText={setRoom} icon="location-outline" />
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <InputField label="Bắt đầu" value={start} onChangeText={setStart} icon="time-outline" />
        </View>
        <View style={{ flex: 1 }}>
          <InputField label="Kết thúc" value={end} onChangeText={setEnd} icon="time-outline" />
        </View>
      </View>
      <Text>Giảng viên được phân công trong màn Lớp học phần. Thông báo tự động đang chờ adapter.</Text>
    </ScreenShell>
  );
};
