import React, { useState } from 'react';
import { Text, View } from '../../theme/themed-native';
import {
  Card,
  CheckboxRow,
  IllustrationCard,
  InputField,
  ListRow,
  PrimaryButton,
  ScreenShell,
  SecondaryButton,
  SectionHeader,
  SegmentedTabs,
} from '../../components/ui';
import { useNav } from '../../navigation/NavigationContext';
import { COLORS } from '../../theme/tokens';
import { api } from '../../services/api';

// 57. Trợ giúp & hỗ trợ
export const U57HelpSupportScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  const [faqQuery,setFaqQuery]=useState('');
  const visibleFaq=(['group','sync','password'] as const).filter(key=>({group:'Cách tham gia nhóm bằng mã?',sync:'Đồng bộ thời khóa biểu từ SSO',password:'Quên mật khẩu phải làm sao?'}[key]).toLocaleLowerCase().includes(faqQuery.trim().toLocaleLowerCase()));
  return (
    <ScreenShell title="Trợ giúp & hỗ trợ" userTab="profile">
      <InputField placeholder="Tìm câu hỏi thường gặp..." value={faqQuery} onChangeText={setFaqQuery} icon="search-outline" />

      <SectionHeader title="Câu hỏi thường gặp" />
      <Card>
        {visibleFaq.includes('group')&&<ListRow
          icon="people-outline"
          iconColor={COLORS.purple}
          title="Cách tham gia nhóm bằng mã?"
          onPress={() => navigate('u11_join_group')}
        />}
        {visibleFaq.includes('sync')&&<ListRow
          icon="sync-outline"
          title="Đồng bộ thời khóa biểu từ SSO"
          onPress={() => showToast('Lịch học trên máy chủ đã có; đồng bộ SSO bên ngoài chưa tích hợp.')}
        />}
        {visibleFaq.includes('password')&&<ListRow
          icon="lock-closed-outline"
          iconColor={COLORS.warning}
          title="Quên mật khẩu phải làm sao?"
          onPress={() => navigate('u20_forgot_password')}
        />}
        {visibleFaq.length===0&&<Text>Không tìm thấy câu hỏi phù hợp.</Text>}
      </Card>

      <SectionHeader title="Liên hệ" />
      <Card>
        <ListRow
          icon="chatbubbles-outline"
          iconColor={COLORS.success}
          title="Chat với bộ phận hỗ trợ"
          onPress={() => navigate('u58_send_feedback')}
        />
        <ListRow
          icon="mail-outline"
          iconColor={COLORS.purple}
          title="Gửi phản hồi"
          onPress={() => navigate('u58_send_feedback')}
        />
      </Card>
    </ScreenShell>
  );
};

// 58. Gửi phản hồi
export const U58SendFeedbackScreen: React.FC = () => {
  const { goBack, showToast } = useNav();
  const [type, setType] = useState('Góp ý');
  const [title,setTitle]=useState('');const [body,setBody]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  const send=async()=>{try{setBusy(true);setError('');await api.feedback.create(type==='Báo lỗi'?'bug':type==='Khác'?'other':'suggestion',title.trim(),body.trim());showToast('Đã lưu phản hồi trên máy chủ.');goBack()}catch{setError('Không gửi được phản hồi. Kiểm tra tiêu đề và nội dung.')}finally{setBusy(false)}};
  return (
    <ScreenShell
      title="Gửi phản hồi"
      footer={
        <PrimaryButton
          title={busy?'Đang gửi...':'Gửi phản hồi'}
          icon="send-outline"
          onPress={send}
        />
      }
    >
      <SegmentedTabs items={['Góp ý', 'Báo lỗi', 'Khác']} active={type} onChange={setType} />
      {!!error&&<Text>{error}</Text>}
      <InputField label="Tiêu đề" value={title} onChangeText={setTitle} icon="create-outline" />
      <InputField
        label="Nội dung"
        multiline
        value={body}
        onChangeText={setBody}
        placeholder="Mô tả chi tiết góp ý của bạn..."
      />
      <IllustrationCard icon="image-outline" title="Ảnh đính kèm sẽ khả dụng sau khi tích hợp lưu trữ" />
      <Card style={{ paddingVertical: 8 }}>
        <CheckboxRow label="Cho phép liên hệ lại qua email" defaultChecked />
      </Card>
    </ScreenShell>
  );
};

// 59. Trạng thái mất kết nối
export const U59OfflineStateScreen: React.FC = () => {
  const { navigate, showToast } = useNav();
  const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  const retry=async()=>{try{setBusy(true);setError('');await api.profile.get();showToast('Đã kết nối lại máy chủ');navigate('u03_home')}catch{setError('Vẫn chưa kết nối được máy chủ.')}finally{setBusy(false)}};
  return (
    <ScreenShell title="Trang chủ" userTab="home">
      <Card tone="amber">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Text style={{ fontSize: 13, fontWeight: '600', color: COLORS.warningText, flex: 1 }}>
            Không có kết nối mạng · Đang dùng dữ liệu đã lưu
          </Text>
        </View>
      </Card>

      <IllustrationCard
        icon="cloud-offline-outline"
        tone="amber"
        title="Không có kết nối"
        subtitle="Kiểm tra Wi-Fi/4G rồi thử lại. Bạn vẫn xem được lịch học và tài liệu đã lưu."
      />

      <View style={{ gap: 10 }}>
        <PrimaryButton
          title={busy?'Đang kiểm tra...':'Thử lại'}
          icon="refresh-outline"
          onPress={retry}
        />
        <SecondaryButton
          title="Xem dữ liệu offline"
          onPress={() => navigate('u46_saved_docs')}
        />
      </View>
      {!!error&&<Text>{error}</Text>}
    </ScreenShell>
  );
};

// 60. Trạng thái trống nhóm học
export const U60EmptyGroupsScreen: React.FC = () => {
  const { navigate } = useNav();
  const [count,setCount]=useState<number|null>(null);const [error,setError]=useState('');
  React.useEffect(()=>{let active=true;api.groups.list().then(result=>{if(active)setCount(result.items.length)}).catch(()=>{if(active)setError('Không kiểm tra được danh sách nhóm.')});return()=>{active=false}},[]);
  return (
    <ScreenShell title="Nhóm học" userTab="groups">
      {!!error&&<Text>{error}</Text>}{count!==null&&count>0&&<Text>Bạn đang tham gia {count} nhóm. Mở danh sách để xem.</Text>}
      <IllustrationCard
        icon="people-outline"
        title={count===null?'Đang kiểm tra nhóm...':count>0?'Nhóm học của bạn':'Bạn chưa tham gia nhóm nào'}
        subtitle="Tạo nhóm mới hoặc nhập mã để cộng tác cùng bạn học."
      />
      <View style={{ gap: 10 }}>
        {count!==null&&count>0&&<SecondaryButton title="Danh sách nhóm" onPress={()=>navigate('u10_groups_list')}/>}
        <SecondaryButton
          title="Nhập mã nhóm"
          onPress={() => navigate('u11_join_group')}
        />
        <PrimaryButton
          title="+ Tạo nhóm mới"
          onPress={() => navigate('u31_create_group')}
        />
      </View>
    </ScreenShell>
  );
};
