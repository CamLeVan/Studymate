import React,{useEffect} from 'react';
import { useColorScheme,View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationProvider, useNav } from './src/navigation/NavigationContext';
import { SCREEN_MAP } from './src/registry/screens';
import { ScreenDirectoryOverlay } from './src/components/ScreenDirectoryModal';
import {isDarkTheme} from './src/theme/local-theme';
import {ThemeProvider} from './src/theme/themed-native';
import {FONT_SCALE} from './src/theme/tokens';

const AppContent: React.FC = () => {
  const { currentId,themeMode,fontSizeMode } = useNav();
  const systemTheme=useColorScheme();
  const dark=isDarkTheme(themeMode,systemTheme);
  useEffect(()=>{void SystemUI.setBackgroundColorAsync(dark?'#0B1220':'#F5F7FB').catch(()=>{})},[dark]);
  const ActiveScreen = SCREEN_MAP[currentId].Component;

  return (
    <ThemeProvider dark={dark} fontScale={FONT_SCALE[fontSizeMode]}>
      <View style={{ flex: 1,backgroundColor:dark?'#0B1220':'#F5F7FB' }}>
        <StatusBar style={dark?'light':'dark'} />
        <ActiveScreen />
        <ScreenDirectoryOverlay />
      </View>
    </ThemeProvider>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationProvider>
        <AppContent />
      </NavigationProvider>
    </SafeAreaProvider>
  );
}
