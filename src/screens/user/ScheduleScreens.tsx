import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Card,
  CheckboxRow,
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
import { COLORS, RADII, SPACING } from '../../theme/tokens';

// 25. Thời khóa biểu (Tháng)
export const U25ScheduleMonthScreen: React.FC = () => {
  const { navigate } = useNav();
  const [selected, setSelected] = useState(14);
  const weeks = [
    [28, 29, 30, 1, 2, 3, 4],
    [5, 6, 7, 8, 9, 10, 11],
    [12, 13, 14, 15, 16, 17, 18],
    [19, 20, 21, 22, 23, 24, 25],
    [26, 27, 28, 29, 30, 31, 1],
  ];
  const eventDays = new Set([12, 13, 14, 15, 16, 20, 21, 22]);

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
            {wk.map((day, di) => {
              const isOut = (wi === 0 && day > 20) || (wi === 4 && day < 10);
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

      <SectionHeader title={`Thứ Tư, ${selected}/10`} />
      <Card tone="blue" onPress={() => navigate('u26_class_detail')}>
        <View style={styles.rowBetween}>
          <View style={styles.rowIconLeft}>
            <View style={[styles.iconBox, { backgroundColor: '#FFFFFF' }]}>
              <Ionicons name="code-slash-outline" size={18} color={COLORS.primary} />
            </View>
            <View>
              <Text style={styles.rowTitle}>Lập trình Web · C304</Text>
              <Text style={styles.rowSubtitle}>07:30 – 09:00 · ThS. Lê Minh Hoàng</Text>
            </View>
          </View>
          <PillBadge label="Đang diễn ra" tone="blue" />
        </View>
      </Card>

      <Card tone="amber" onPress={() => navigate('u26_class_detail')}>
        <View style={styles.rowBetween}>
          <View style={styles.rowIconLeft}>
            <View style={[styles.iconBox, { backgroundColor: '#FFFFFF' }]}>
              <Ionicons name="server-outline" size={18} color={COLORS.warning} />
            </View>
            <View>
              <Text style={styles.rowTitle}>Cơ sở dữ liệu · B201</Text>
              <Text style={styles.rowSubtitle}>13:30 – 15:00</Text>
            </View>
          </View>
          <PillBadge label="Sắp tới" tone="amber" />
        </View>
      </Card>
    </ScreenShell>
  );
};

// 26. Chi tiết buổi học
export const U26ClassDetailScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  return (
    <ScreenShell
      title="Chi tiết buổi học"
      footer={
        <View style={{ gap: 10 }}>
          <PrimaryButton
            title="Mở kho tài liệu môn"
            icon="folder-open-outline"
            onPress={() => navigate('u44_lecture_slides')}
          />
          <SecondaryButton
            title="Thêm vào lịch cá nhân"
            onPress={() => {
              showToast('Đã thêm vào lịch cá nhân');
              navigate('u27_add_personal_event');
            }}
          />
        </View>
      }
    >
      <Text style={styles.h1}>Lập trình Web (IT2025)</Text>
      <KeyValueTable
        rows={[
          { label: 'Thời gian', value: 'Thứ Tư · 07:30 – 09:00' },
          { label: 'Phòng học', value: 'C304' },
          { label: 'Giảng viên', value: 'ThS. Lê Minh Hoàng' },
          { label: 'Tuần học', value: 'Tuần 6 / 15' },
        ]}
      />
      <InputField
        label="Ghi chú buổi học"
        multiline
        defaultValue="Mang laptop, ôn React hooks"
        icon="document-text-outline"
      />
      <Card>
        <ToggleRow icon="notifications-outline" title="Nhắc trước 15 phút" defaultValue />
      </Card>
    </ScreenShell>
  );
};

// 27. Thêm lịch cá nhân
export const U27AddPersonalEventScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  const [repeat, setRepeat] = useState('Không');
  return (
    <ScreenShell
      title="Thêm lịch cá nhân"
      footer={
        <PrimaryButton
          title="Lưu lịch"
          icon="checkmark"
          onPress={() => {
            showToast('Đã lưu lịch cá nhân');
            goBack();
          }}
        />
      }
    >
      <InputField label="Tiêu đề" defaultValue="Họp nhóm đồ án" icon="create-outline" />
      <InputField label="Ngày" defaultValue="16/10/2026" icon="calendar-outline" />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <InputField label="Bắt đầu" defaultValue="14:00" icon="time-outline" />
        </View>
        <View style={{ flex: 1 }}>
          <InputField label="Kết thúc" defaultValue="15:30" icon="time-outline" />
        </View>
      </View>
      <InputField label="Địa điểm" defaultValue="Thư viện tầng 2" icon="location-outline" />
      <Text style={{ fontSize: 12.5, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 6 }}>
        Lặp lại
      </Text>
      <SegmentedTabs items={['Không', 'Hàng tuần', 'Hàng ngày']} active={repeat} onChange={setRepeat} />
      <Card>
        <ToggleRow icon="notifications-outline" title="Nhắc trước 30 phút" defaultValue />
      </Card>
    </ScreenShell>
  );
};

// 28. Lịch thi
export const U28ExamsScreen: React.FC = () => {
  const { navigate } = useNav();
  const [tab, setTab] = useState('Sắp tới');
  return (
    <ScreenShell title="Lịch thi" userTab="schedule">
      <SegmentedTabs items={['Sắp tới', 'Đã thi']} active={tab} onChange={setTab} />

      <Card tone="amber" onPress={() => navigate('u29_exam_detail')}>
        <View style={styles.rowBetween}>
          <View style={styles.rowIconLeft}>
            <View style={[styles.iconBox, { backgroundColor: '#FFFFFF' }]}>
              <Ionicons name="server-outline" size={18} color={COLORS.warning} />
            </View>
            <View>
              <Text style={styles.rowTitle}>Cơ sở dữ liệu · Giữa kỳ</Text>
              <Text style={styles.rowSubtitle}>20/10/2026 · 09:15 · Phòng B201</Text>
            </View>
          </View>
          <PillBadge label="Còn 6 ngày" tone="amber" />
        </View>
      </Card>

      <Card tone="amber" onPress={() => navigate('u29_exam_detail')}>
        <View style={styles.rowBetween}>
          <View style={styles.rowIconLeft}>
            <View style={[styles.iconBox, { backgroundColor: '#FFFFFF' }]}>
              <Ionicons name="globe-outline" size={18} color={COLORS.warning} />
            </View>
            <View>
              <Text style={styles.rowTitle}>Mạng máy tính · Cuối kỳ</Text>
              <Text style={styles.rowSubtitle}>02/11/2026 · 13:30 · Phòng A105</Text>
            </View>
          </View>
          <PillBadge label="Còn 19 ngày" tone="amber" />
        </View>
      </Card>

      <Card tone="amber" onPress={() => navigate('u29_exam_detail')}>
        <View style={styles.rowBetween}>
          <View style={styles.rowIconLeft}>
            <View style={[styles.iconBox, { backgroundColor: '#FFFFFF' }]}>
              <Ionicons name="hardware-chip-outline" size={18} color={COLORS.warning} />
            </View>
            <View>
              <Text style={styles.rowTitle}>Kiến trúc MT · Báo cáo</Text>
              <Text style={styles.rowSubtitle}>Hạn nộp 05/11/2026</Text>
            </View>
          </View>
          <PillBadge label="Còn 3 tuần" tone="amber" />
        </View>
      </Card>

      <Text style={{ fontSize: 12, color: COLORS.textMuted }}>Nhắc tự động trước 3 ngày và 1 ngày</Text>
    </ScreenShell>
  );
};

// 29. Chi tiết lịch thi
export const U29ExamDetailScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  return (
    <ScreenShell
      title="Chi tiết lịch thi"
      footer={
        <PrimaryButton
          title="Thêm vào lịch cá nhân"
          onPress={() => showToast('Đã thêm lịch thi vào lịch cá nhân')}
        />
      }
    >
      <Text style={styles.h1}>Cơ sở dữ liệu · Giữa kỳ</Text>
      <KeyValueTable
        rows={[
          { label: 'Ngày thi', value: '20/10/2026' },
          { label: 'Giờ thi', value: '09:15 – 10:45' },
          { label: 'Phòng thi', value: 'B201' },
          { label: 'Hình thức', value: 'Trắc nghiệm + tự luận' },
          { label: 'Số báo danh', value: '0123' },
        ]}
      />
      <SectionHeader title="Tài liệu ôn tập" />
      <Card>
        <ListRow
          icon="document-text-outline"
          title="Đề cương CSDL.pdf"
          subtitle="3 tệp · Cập nhật 12/10"
          badge={{ label: 'PDF', tone: 'blue' }}
          onPress={() => navigate('u14_file_preview')}
        />
      </Card>
      <Card>
        <ToggleRow icon="notifications-outline" title="Nhắc trước 1 ngày" defaultValue />
      </Card>
    </ScreenShell>
  );
};

// 30. Nhắc lịch học & thi
export const U30ScheduleRemindersScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  const [remindAt, setRemindAt] = useState('15 phút');
  return (
    <ScreenShell
      title="Nhắc lịch học & thi"
      footer={
        <PrimaryButton
          title="Lưu cài đặt"
          icon="checkmark"
          onPress={() => {
            showToast('Đã lưu cài đặt nhắc lịch');
            goBack();
          }}
        />
      }
    >
      <Card>
        <ToggleRow icon="notifications-outline" title="Nhắc buổi học" defaultValue />
        <ToggleRow icon="calendar-outline" iconColor={COLORS.warning} title="Nhắc lịch thi" defaultValue />
        <ToggleRow icon="flag-outline" iconColor={COLORS.success} title="Nhắc hạn nộp bài" defaultValue />
      </Card>

      <SectionHeader title="Thời điểm nhắc" />
      <SegmentedTabs items={['15 phút', '30 phút', '1 giờ']} active={remindAt} onChange={setRemindAt} />

      <SectionHeader title="Kênh nhận thông báo" />
      <Card>
        <CheckboxRow label="Thông báo đẩy" defaultChecked />
        <CheckboxRow label="Email" defaultChecked />
        <CheckboxRow label="Tin nhắn SMS" defaultChecked={false} />
      </Card>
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
