import React,{createContext,useContext} from 'react';
import {
  KeyboardAvoidingView as NativeKeyboardAvoidingView,
  ScrollView as NativeScrollView,
  Switch as NativeSwitch,
  Text as NativeText,
  TextInput as NativeTextInput,
  TouchableOpacity as NativeTouchableOpacity,
  View as NativeView,
} from 'react-native';
import {SafeAreaView as NativeSafeAreaView} from 'react-native-safe-area-context';
import {LinearGradient as NativeLinearGradient} from 'expo-linear-gradient';
import {Ionicons as NativeIonicons} from '@expo/vector-icons';

export {Modal,Platform,StyleSheet} from 'react-native';
export type {ViewStyle} from 'react-native';

const DarkContext=createContext(false);
const FontScaleContext=createContext(1);
export const ThemeProvider:React.FC<{dark:boolean;fontScale?:number;children:React.ReactNode}>=({dark,fontScale=1,children})=>(
  <DarkContext.Provider value={dark}>
    <FontScaleContext.Provider value={fontScale}>{children}</FontScaleContext.Provider>
  </DarkContext.Provider>
);
export const useDarkPalette=()=>useContext(DarkContext);
export const useFontScale=()=>useContext(FontScaleContext);

const TYPE_SCALE=[11,12,14,16,18,20,24,28] as const;
export function normalizeFontSize(size:number):number{
  if(!Number.isFinite(size)||size<=0)return 14;
  let best:number=TYPE_SCALE[0];
  let bestDiff=Math.abs(size-best);
  for(const step of TYPE_SCALE){
    const diff=Math.abs(size-step);
    if(diff<=bestDiff){best=step;bestDiff=diff}
  }
  return best;
}

type ColorRole='foreground'|'background'|'border'|'shadow';
const foreground:Record<string,string>={
  '#101828':'#F5F8FF','#475467':'#D1DBEA','#667085':'#B7C5D8',
  '#155EEF':'#91B9FF','#0B46C6':'#ABC8FF','#0E48C5':'#ABC8FF',
  '#027A48':'#87E8B2','#B54708':'#FFD49B','#B42318':'#FFB3AC',
  '#6941C6':'#CBB8FF','#0E9384':'#82E4D4','#DC6803':'#FFCA89',
  '#D92D20':'#FFAAA3','#12B76A':'#83E7AE','#7A5AF8':'#C1AEFF',
  '#CBD5E1':'#8190A8','#6CE9A6':'#8FEDBA',
};
const background:Record<string,string>={
  '#F5F7FB':'#0B1220','#FFFFFF':'#172235','#F8FAFC':'#1B2940',
  '#E6ECF5':'#2C3C53','#D0D9E8':'#40536E',
  '#EEF4FF':'#1A3154','#D1E0FF':'#2A4975','#F3F7FF':'#1A3154',
  '#F8FBFF':'#1A3154','#D7E5FF':'#2A4975','#DCE6FA':'#2B4264',
  '#ECFDF3':'#15392B','#F3FCF7':'#15392B','#C7F2DA':'#24583F',
  '#FFFAEB':'#3B2D19','#FFFBF0':'#3B2D19','#FFF7E6':'#3B2D19','#FDE7B2':'#66502B',
  '#FEF3F2':'#3E252A','#FFF5F4':'#3E252A','#FAD4D0':'#704044',
  '#F4F3FF':'#2B264B','#F8F6FF':'#2B264B','#D9D6FE':'#473F70','#E4DCFF':'#473F70',
  '#F0FDF9':'#173A36','#99F6E0':'#285B53',
  '#F2F4F7':'#222E41','#F2F5FC':'#222E41','#E5EAF4':'#293A54',
  '#EAF0FA':'#293A54','#EAEEF6':'#293A54','#EEF2F7':'#293A54','#EEF2F8':'#293A54',
  '#155EEF':'#2456B3','#0B46C6':'#173D8D','#0E48C5':'#173D8D',
  '#12B76A':'#176A43','#DC6803':'#96510E','#D92D20':'#A43731',
  '#6941C6':'#6547B2','#0E9384':'#126F66','#7A5AF8':'#6047BD',
  '#D0D5DD':'#4A5C76',
};
const border:Record<string,string>={
  '#FFFFFF':'#53657E','#E6ECF5':'#34465F','#D0D9E8':'#53657E',
  '#D1E0FF':'#436492','#D7E5FF':'#436492','#D9D6FE':'#675995',
  '#C7F2DA':'#326E51','#FDE7B2':'#826331','#FAD4D0':'#8B4C4D',
  '#99F6E0':'#377B70','#155EEF':'#91B9FF','#0B46C6':'#ABC8FF',
  '#D0D5DD':'#53657E',
};

const luminance=(hex:string)=>{const values=[1,3,5].map(index=>parseInt(hex.slice(index,index+2),16)/255).map(value=>value<=0.04045?value/12.92:((value+0.055)/1.055)**2.4);return values[0]*0.2126+values[1]*0.7152+values[2]*0.0722};
export function paletteColor<T>(value:T,role:ColorRole,dark:boolean):T{
  if(!dark||typeof value!=='string')return value;
  const key=value.toUpperCase();
  if(role==='foreground'){
    if(foreground[key])return foreground[key] as T;
    if(key==='#FFFFFF')return '#FFFFFF' as T;
    if(/^#[0-9A-F]{6}$/.test(key)&&luminance(key)<0.25)return '#E8EFF9' as T;
    return value;
  }
  if(role==='background'){
    if(background[key])return background[key] as T;
    if(/^#[0-9A-F]{6}$/.test(key)&&luminance(key)>0.68)return '#1B2940' as T;
    return value;
  }
  if(role==='border'){
    if(border[key])return border[key] as T;
    if(/^#[0-9A-F]{6}$/.test(key)&&luminance(key)>0.68)return '#53657E' as T;
    return value;
  }
  return key==='#0F172A'?'#000000' as T:value;
}

const roleForStyleKey=(key:string):ColorRole|undefined=>{
  if(key==='color'||key==='tintColor'||key==='textDecorationColor')return 'foreground';
  if(key==='backgroundColor')return 'background';
  if(key==='shadowColor')return 'shadow';
  if(key.startsWith('border')&&key.endsWith('Color'))return 'border';
  return undefined;
};
export function paletteStyle<T>(style:T,dark:boolean):T{
  if(!dark||!style)return style;
  if(Array.isArray(style))return style.map(item=>paletteStyle(item,dark)) as T;
  if(typeof style!=='object')return style;
  const source=style as Record<string,unknown>;
  const result:Record<string,unknown>={...source};
  for(const [key,value] of Object.entries(source)){
    const role=roleForStyleKey(key);
    if(role&&typeof value==='string')result[key]=paletteColor(value,role,true);
  }
  return result as T;
}

export function textStyle<T>(style:T,dark:boolean,fontScale:number):T{
  const themed=paletteStyle(style,dark);
  const scale=(raw:number)=>Math.round(normalizeFontSize(raw)*fontScale*10)/10;
  const flatten=(input:unknown):Record<string,unknown>=>{
    if(!input)return {};
    if(Array.isArray(input))return input.reduce<Record<string,unknown>>((acc,item)=>({...acc,...flatten(item)}),{});
    if(typeof input==='object')return input as Record<string,unknown>;
    return {};
  };
  const merged=flatten(themed);
  const hasSize=typeof merged.fontSize==='number';
  const hasColor=typeof merged.color==='string';
  const nextSize=scale(hasSize?(merged.fontSize as number):14);
  const extra:Record<string,unknown>={fontSize:nextSize};
  if(!hasColor)extra.color=dark?'#D1DBEA':'#475467';
  if(typeof merged.lineHeight==='number'){
    extra.lineHeight=Math.round((merged.lineHeight as number)*fontScale);
  }else if(!hasSize){
    extra.lineHeight=Math.round(20*fontScale);
  }
  return { ...merged, ...extra } as T;
}

export const View:React.FC<React.ComponentProps<typeof NativeView>>=props=>{const dark=useDarkPalette();return <NativeView {...props} style={paletteStyle(props.style,dark)}/>};
export const Text:React.FC<React.ComponentProps<typeof NativeText>>=props=>{const dark=useDarkPalette();const fontScale=useFontScale();return <NativeText {...props} style={textStyle(props.style,dark,fontScale)}/>};
export const TouchableOpacity:React.FC<React.ComponentProps<typeof NativeTouchableOpacity>>=props=>{const dark=useDarkPalette();return <NativeTouchableOpacity {...props} style={paletteStyle(props.style,dark)}/>};
export const ScrollView:React.FC<React.ComponentProps<typeof NativeScrollView>>=props=>{const dark=useDarkPalette();return <NativeScrollView {...props} style={paletteStyle(props.style,dark)} contentContainerStyle={paletteStyle(props.contentContainerStyle,dark)}/>};
export const KeyboardAvoidingView:React.FC<React.ComponentProps<typeof NativeKeyboardAvoidingView>>=props=>{const dark=useDarkPalette();return <NativeKeyboardAvoidingView {...props} style={paletteStyle(props.style,dark)} contentContainerStyle={paletteStyle(props.contentContainerStyle,dark)}/>};
export const TextInput:React.FC<React.ComponentProps<typeof NativeTextInput>>=props=>{const dark=useDarkPalette();const fontScale=useFontScale();return <NativeTextInput {...props} style={textStyle(props.style,dark,fontScale)} placeholderTextColor={paletteColor(props.placeholderTextColor,'foreground',dark)} selectionColor={paletteColor(props.selectionColor,'foreground',dark)}/>};
export const Switch:React.FC<React.ComponentProps<typeof NativeSwitch>>=props=>{const dark=useDarkPalette();return <NativeSwitch {...props} style={paletteStyle(props.style,dark)} trackColor={props.trackColor?{false:paletteColor(props.trackColor.false,'background',dark),true:paletteColor(props.trackColor.true,'background',dark)}:undefined} thumbColor={paletteColor(props.thumbColor,'foreground',dark)}/>};
export const SafeAreaView:React.FC<React.ComponentProps<typeof NativeSafeAreaView>>=props=>{const dark=useDarkPalette();return <NativeSafeAreaView {...props} style={paletteStyle(props.style,dark)}/>};
export const Ionicons:React.FC<React.ComponentProps<typeof NativeIonicons>>=props=>{const dark=useDarkPalette();return <NativeIonicons {...props} color={paletteColor(props.color,'foreground',dark)} style={paletteStyle(props.style,dark)}/>};
export const LinearGradient:React.FC<React.ComponentProps<typeof NativeLinearGradient>>=props=>{const dark=useDarkPalette();const colors=dark?props.colors.map(color=>paletteColor(color,'background',true)??color) as unknown as typeof props.colors:props.colors;return <NativeLinearGradient {...props} colors={colors} style={paletteStyle(props.style,dark)}/>};
