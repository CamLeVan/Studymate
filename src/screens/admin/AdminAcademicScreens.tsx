import React, { useState } from 'react';
import { Text, View } from 'react-native';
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
  ToggleRow,
} from '../../components/ui';
import { useNav } from '../../navigation/NavigationContext';
import { COLORS } from '../../theme/tokens';

// 74. Quản lý môn học
export const A74CoursesListScreen: React.FC = () => {
  const { navigate } = useNav();
  const [term, setTerm] = useState('HK1 2026-27');
  return (
    <ScreenShell
      title="Quản lý môn học"
      showBack={false}
      isAdmin
      adminTab="academic"
      footer={
        <PrimaryButton
          title="+ Thêm môn học"
          onPress={() => navigate('a75_add_course')}
        />
      }
    >
      <InputField placeholder="Tìm môn học, mã môn..." icon="search-outline" />
      <SegmentedTabs items={['HK1 2026-27', 'HK2 2025-26']} active={term} onChange={setTerm} />
      <Card>
        <ListRow
          icon="book-outline"
          title="Thiết kế UX/UI (IT2040)"
          subtitle="3 TC · 4 lớp · 168 SV"
          badge={{ label: 'Đang mở', tone: 'blue' }}
          onPress={() => navigate('a76_course_detail_admin')}
        />
        <ListRow
          icon="globe-outline"
          title="Mạng máy tính (IT2011)"
          subtitle="3 TC · 3 lớp · 126 SV"
          badge={{ label: 'Đang mở', tone: 'blue' }}
          onPress={() => navigate('a76_course_detail_admin')}
        />
        <ListRow
          icon="code-slash-outline"
          title="Lập trình Web (IT2025)"
          subtitle="3 TC · 4 lớp · 160 SV"
          badge={{ label: 'Đang mở', tone: 'blue' }}
          onPress={() => navigate('a76_course_detail_admin')}
        />
        <ListRow
          icon="server-outline"
          title="Cơ sở dữ liệu (IT2031)"
          subtitle="3 TC · 3 lớp · 120 SV"
          badge={{ label: 'Đang mở', tone: 'blue' }}
          onPress={() => navigate('a76_course_detail_admin')}
        />
      </Card>
    </ScreenShell>
  );
};

// 75. Thêm môn học
export const A75AddCourseScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  return (
    <ScreenShell
      title="Thêm môn học"
      isAdmin
      footer={
        <PrimaryButton
          title="Lưu môn học"
          icon="checkmark"
          onPress={() => {
            showToast('Đã thêm môn học IT2050');
            goBack();
          }}
        />
      }
    >
      <InputField label="Mã môn" defaultValue="IT2050" icon="barcode-outline" />
      <SelectField label="Tên môn học" value="Trí tuệ nhân tạo cơ bản" icon="book-outline" />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <InputField label="Số tín chỉ" defaultValue="3" icon="layers-outline" />
        </View>
        <View style={{ flex: 1 }}>
          <InputField label="Học kỳ" defaultValue="HK1 26-27" icon="calendar-outline" />
        </View>
      </View>
      <SelectField label="Khoa phụ trách" value="Khoa học Máy tính" icon="business-outline" />
      <InputField
        label="Mô tả"
        multiline
        defaultValue="Giới thiệu các thuật toán AI nền tảng"
      />
    </ScreenShell>
  );
};

// 76. Chi tiết môn học Admin
export const A76CourseDetailAdminScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  const [tab, setTab] = useState('Tổng quan');
  return (
    <ScreenShell
      title="Thiết kế UX/UI"
      isAdmin
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <DangerOutlineButton
            title="Xóa môn"
            style={{ flex: 1 }}
            onPress={() => showToast('Đã gửi yêu cầu xóa môn học')}
          />
          <PrimaryButton
            title="Chỉnh sửa"
            style={{ flex: 1 }}
            onPress={() => navigate('a75_add_course')}
          />
        </View>
      }
    >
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
          { label: 'Mã môn', value: 'IT2040' },
          { label: 'Số tín chỉ', value: '3' },
          { label: 'Giảng viên', value: 'ThS. Trần Lê Quỳnh' },
          { label: 'Tổng sinh viên', value: '168' },
        ]}
      />
      <SectionHeader
        title="Lớp học phần"
        actionLabel="Gán giảng viên"
        onAction={() => navigate('a77_assign_lecturer')}
      />
      <Card>
        <ListRow
          icon="people-outline"
          title="23IT.B · Thứ Hai 07:30"
          subtitle="A302 · 42 SV"
          onPress={() => navigate('a78_class_sections')}
        />
        <ListRow
          icon="people-outline"
          title="23IT.A · Thứ Ba 13:30"
          subtitle="A305 · 40 SV"
          onPress={() => navigate('a78_class_sections')}
        />
      </Card>
    </ScreenShell>
  );
};

// 77. Gán giảng viên
export const A77AssignLecturerScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  return (
    <ScreenShell
      title="Gán giảng viên"
      isAdmin
      footer={
        <PrimaryButton
          title="Xác nhận gán"
          icon="checkmark"
          onPress={() => {
            showToast('Đã gán giảng viên phụ trách');
            goBack();
          }}
        />
      }
    >
      <InputField placeholder="Tìm giảng viên..." icon="search-outline" />
      <Card>
        <ListRow
          icon="person-outline"
          title="ThS. Trần Lê Quỳnh"
          subtitle="Khoa CNTT · 3 lớp"
          badge={{ label: 'Đã chọn', tone: 'blue' }}
          onPress={() => showToast('Đã chọn ThS. Trần Lê Quỳnh')}
        />
        <ListRow
          icon="person-outline"
          iconColor={COLORS.purple}
          title="ThS. Lê Minh Hoàng"
          subtitle="Khoa CNTT · 2 lớp"
          onPress={() => showToast('Đã chọn ThS. Lê Minh Hoàng')}
        />
        <ListRow
          icon="person-outline"
          iconColor={COLORS.teal}
          title="TS. Phạm Thị Hà"
          subtitle="Khoa CNTT · 4 lớp"
          onPress={() => showToast('Đã chọn TS. Phạm Thị Hà')}
        />
        <ListRow
          icon="person-outline"
          iconColor={COLORS.warning}
          title="ThS. Võ Quốc Bảo"
          subtitle="Khoa Kinh tế số · 1 lớp"
          onPress={() => showToast('Đã chọn ThS. Võ Quốc Bảo')}
        />
      </Card>
    </ScreenShell>
  );
};

// 78. Lớp học phần
export const A78ClassSectionsScreen: React.FC = () => {
  const { navigate } = useNav();
  const [tab, setTab] = useState('Đang mở');
  return (
    <ScreenShell
      title="Lớp học phần"
      isAdmin
      adminTab="academic"
      footer={
        <PrimaryButton
          title="+ Tạo lớp học phần"
          onPress={() => navigate('a80_add_session')}
        />
      }
    >
      <SegmentedTabs items={['Tất cả', 'Đang mở', 'Đã đóng']} active={tab} onChange={setTab} />
      <Card>
        <ListRow
          icon="school-outline"
          title="23IT.B · IT2040"
          subtitle="Thứ Hai 07:30 · A302 · 42/45 SV"
          badge={{ label: 'Đang mở', tone: 'blue' }}
          onPress={() => navigate('a79_admin_schedule')}
        />
        <ListRow
          icon="school-outline"
          title="23IT.A · IT2040"
          subtitle="Thứ Ba 13:30 · A305 · 40/45 SV"
          badge={{ label: 'Đang mở', tone: 'blue' }}
          onPress={() => navigate('a79_admin_schedule')}
        />
        <ListRow
          icon="school-outline"
          title="23IT.C · IT2025"
          subtitle="Thứ Tư 07:30 · C304 · 45/45 SV"
          badge={{ label: 'Đã đầy', tone: 'amber' }}
          onPress={() => navigate('a79_admin_schedule')}
        />
        <ListRow
          icon="school-outline"
          title="22IT.A · IT2011"
          subtitle="Thứ Ba 09:15 · A105 · 38/40 SV"
          badge={{ label: 'Đã đóng', tone: 'gray' }}
          onPress={() => navigate('a79_admin_schedule')}
        />
      </Card>
    </ScreenShell>
  );
};

// 79. Thời khóa biểu Admin
export const A79AdminScheduleScreen: React.FC = () => {
  const { navigate } = useNav();
  const [tab, setTab] = useState('Tuần');
  return (
    <ScreenShell
      title="Thời khóa biểu"
      isAdmin
      adminTab="academic"
      footer={
        <PrimaryButton
          title="+ Thêm buổi học"
          onPress={() => navigate('a80_add_session')}
        />
      }
    >
      <SegmentedTabs items={['Tuần', 'Tháng']} active={tab} onChange={setTab} />
      <Text style={{ fontSize: 13.5, fontWeight: '700', color: COLORS.text, marginBottom: 10 }}>
        Tuần 42 · 12–18/10/2026
      </Text>
      <Card>
        <ListRow
          icon="calendar-outline"
          title="Thứ Hai · 07:30"
          subtitle="Thiết kế UX/UI · A302 · 23IT.B"
          onPress={() => navigate('a80_add_session')}
        />
        <ListRow
          icon="globe-outline"
          title="Thứ Ba · 09:15"
          subtitle="Mạng máy tính · A105 · 22IT.A"
          onPress={() => navigate('a80_add_session')}
        />
        <ListRow
          icon="code-slash-outline"
          title="Thứ Tư · 07:30"
          subtitle="Lập trình Web · C304 · 23IT.C"
          onPress={() => navigate('a80_add_session')}
        />
        <ListRow
          icon="server-outline"
          title="Thứ Năm · 13:30"
          subtitle="Cơ sở dữ liệu · B201 · 23IT.B"
          onPress={() => navigate('a80_add_session')}
        />
      </Card>
    </ScreenShell>
  );
};

// 80. Thêm buổi học
export const A80AddSessionScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  return (
    <ScreenShell
      title="Thêm buổi học"
      isAdmin
      footer={
        <PrimaryButton
          title="Lưu buổi học"
          icon="checkmark"
          onPress={() => {
            showToast('Đã lưu buổi học và gửi thông báo');
            goBack();
          }}
        />
      }
    >
      <SelectField label="Môn học" value="Thiết kế UX/UI (IT2040)" icon="book-outline" />
      <SelectField label="Lớp học phần" value="23IT.B" icon="people-outline" />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <InputField label="Thứ" defaultValue="Thứ Hai" icon="calendar-outline" />
        </View>
        <View style={{ flex: 1 }}>
          <InputField label="Phòng" defaultValue="A302" icon="location-outline" />
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <InputField label="Bắt đầu" defaultValue="07:30" icon="time-outline" />
        </View>
        <View style={{ flex: 1 }}>
          <InputField label="Kết thúc" defaultValue="09:00" icon="time-outline" />
        </View>
      </View>
      <InputField label="Giảng viên" defaultValue="ThS. Trần Lê Quỳnh" icon="person-outline" />
      <Card>
        <ToggleRow icon="notifications-outline" title="Thông báo cho sinh viên" defaultValue />
      </Card>
    </ScreenShell>
  );
};
