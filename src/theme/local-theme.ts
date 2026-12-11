import * as SecureStore from 'expo-secure-store';

export type ThemeMode='Sáng'|'Tối'|'Tự động';
const THEME_KEY='studymate.theme-mode';

export const isThemeMode=(value:string|null):value is ThemeMode=>value==='Sáng'||value==='Tối'||value==='Tự động';
export async function loadLocalThemeMode():Promise<ThemeMode|null>{
  const value=await SecureStore.getItemAsync(THEME_KEY);
  return isThemeMode(value)?value:null;
}
export async function saveLocalThemeMode(value:ThemeMode):Promise<void>{
  await SecureStore.setItemAsync(THEME_KEY,value);
}
export const isDarkTheme=(mode:ThemeMode,system:'light'|'dark'|null|undefined)=>mode==='Tối'||(mode==='Tự động'&&system==='dark');
