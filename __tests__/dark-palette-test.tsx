import React from 'react';
import {render} from '@testing-library/react-native';
import {StyleSheet as NativeStyleSheet,processColor} from 'react-native';
import {ThemeProvider,LinearGradient,Switch,Text,TextInput,View,paletteColor} from '../src/theme/themed-native';
import {NavigationProvider} from '../src/navigation/NavigationContext';
import {U09OnboardingScreen} from '../src/screens/user/CoreScreens';
import {A62Admin2FAScreen} from '../src/screens/admin/AdminDashboardScreens';

const styles=NativeStyleSheet.create({surface:{backgroundColor:'#FFFFFF',borderColor:'#E6ECF5',borderWidth:1},heading:{color:'#101828'}});

it('applies dark colors to static and inline styles without changing layout',async()=>{
  const view=await render(<ThemeProvider dark><View testID="surface" style={[styles.surface,{padding:12}]}><Text testID="heading" style={styles.heading}>StudyMate</Text><TextInput testID="input" placeholderTextColor="#667085" style={{color:'#101828',backgroundColor:'#F8FAFC'}}/></View></ThemeProvider>);
  const surface=view.getByTestId('surface').props.style;
  const heading=view.getByTestId('heading').props.style;
  const input=view.getByTestId('input').props;
  expect(surface).toEqual([{backgroundColor:'#172235',borderColor:'#34465F',borderWidth:1},{padding:12}]);
  expect(heading.color).toBe('#F5F8FF');
  expect(input.placeholderTextColor).toBe('#B7C5D8');
  expect(input.style.backgroundColor).toBe('#1B2940');
});

it('preserves light styles and keeps semantic text readable on dark surfaces',async()=>{
  const view=await render(<ThemeProvider dark={false}><View testID="surface" style={styles.surface}><Text testID="heading" style={styles.heading}>StudyMate</Text></View></ThemeProvider>);
  expect(view.getByTestId('surface').props.style.backgroundColor).toBe('#FFFFFF');
  expect(view.getByTestId('heading').props.style.color).toBe('#101828');
  expect(paletteColor('#155EEF','foreground',true)).toBe('#91B9FF');
  expect(paletteColor('#155EEF','background',true)).toBe('#2456B3');
});

it('updates visible styles when the theme changes without remounting the screen',async()=>{
  const element=(dark:boolean)=><ThemeProvider dark={dark}><View testID="surface" style={styles.surface}><Text testID="heading" style={styles.heading}>StudyMate</Text></View></ThemeProvider>;
  const view=await render(element(false));
  expect(view.getByTestId('surface').props.style.backgroundColor).toBe('#FFFFFF');
  await view.rerender(element(true));
  expect(view.getByTestId('surface').props.style.backgroundColor).toBe('#172235');
  expect(view.getByTestId('heading').props.style.color).toBe('#F5F8FF');
});

it('themes gradients and switches used throughout the screen registry',async()=>{
  const view=await render(<ThemeProvider dark><LinearGradient testID="hero" colors={['#155EEF','#0B46C6']}><Switch testID="toggle" value trackColor={{false:'#D0D5DD',true:'#155EEF'}} thumbColor="#FFFFFF"/></LinearGradient></ThemeProvider>);
  expect(view.getByTestId('hero').props.colors).toEqual([processColor('#2456B3'),processColor('#173D8D')]);
  expect(view.getByTestId('toggle').props).toMatchObject({onTintColor:'#2456B3',tintColor:'#4A5C76',thumbTintColor:'#FFFFFF'});
});

function contrast(first:string,second:string){
  const luminance=(hex:string)=>{const parts=[1,3,5].map(index=>parseInt(hex.slice(index,index+2),16)/255).map(value=>value<=0.04045?value/12.92:((value+0.055)/1.055)**2.4);return parts[0]*0.2126+parts[1]*0.7152+parts[2]*0.0722};
  const a=luminance(first),b=luminance(second);return (Math.max(a,b)+0.05)/(Math.min(a,b)+0.05);
}

it('keeps primary, secondary and action text above 4.5:1 contrast',()=>{
  for(const [text,bg] of [['#F5F8FF','#172235'],['#D1DBEA','#172235'],['#B7C5D8','#172235'],['#91B9FF','#172235'],['#FFFFFF','#2456B3']])expect(contrast(text,bg)).toBeGreaterThanOrEqual(4.5);
});

it('colors real student and admin screens with the same dark text palette',async()=>{
  const student=await render(<NavigationProvider><ThemeProvider dark><U09OnboardingScreen/></ThemeProvider></NavigationProvider>);
  expect(NativeStyleSheet.flatten(student.getByText('Quản lý lịch học dễ dàng').props.style).color).toBe('#F5F8FF');
  await student.unmount();
  const admin=await render(<NavigationProvider><ThemeProvider dark><A62Admin2FAScreen/></ThemeProvider></NavigationProvider>);
  expect(NativeStyleSheet.flatten(admin.getByText('Nhập mã xác thực').props.style).color).toBe('#F5F8FF');
});
