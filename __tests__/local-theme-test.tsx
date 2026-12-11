import * as SecureStore from 'expo-secure-store';
import React from 'react';
import {Text} from 'react-native';
import {fireEvent,render,waitFor} from '@testing-library/react-native';
import {isDarkTheme,loadLocalThemeMode,saveLocalThemeMode} from '../src/theme/local-theme';
import {NavigationProvider,useNav} from '../src/navigation/NavigationContext';

jest.mock('expo-secure-store',()=>({getItemAsync:jest.fn(),setItemAsync:jest.fn()}));
const getItem=SecureStore.getItemAsync as jest.Mock;
const setItem=SecureStore.setItemAsync as jest.Mock;

beforeEach(()=>{jest.clearAllMocks();getItem.mockResolvedValue(null);setItem.mockResolvedValue(undefined)});

it('restores a validated local theme and persists a new selection',async()=>{
  getItem.mockResolvedValueOnce('Tối');
  expect(await loadLocalThemeMode()).toBe('Tối');
  await saveLocalThemeMode('Tự động');
  expect(setItem).toHaveBeenCalledWith('studymate.theme-mode','Tự động');
  getItem.mockResolvedValueOnce('invalid');
  expect(await loadLocalThemeMode()).toBeNull();
});

it('resolves automatic mode from the device appearance',()=>{
  expect(isDarkTheme('Tối','light')).toBe(true);
  expect(isDarkTheme('Tự động','dark')).toBe(true);
  expect(isDarkTheme('Tự động','light')).toBe(false);
  expect(isDarkTheme('Sáng','dark')).toBe(false);
});

it('restores and persists the root navigation theme',async()=>{
  getItem.mockResolvedValueOnce('Tối');
  const Probe=()=>{const {themeMode,setThemeMode}=useNav();return <Text onPress={()=>setThemeMode('Tự động')}>{themeMode}</Text>};
  const view=await render(<NavigationProvider><Probe/></NavigationProvider>);
  await waitFor(()=>expect(view.getByText('Tối')).toBeTruthy());
  fireEvent.press(view.getByText('Tối'));
  await waitFor(()=>expect(setItem).toHaveBeenCalledWith('studymate.theme-mode','Tự động'));
});
