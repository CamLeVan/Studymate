import React from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationProvider, useNav } from './src/navigation/NavigationContext';
import { SCREEN_MAP } from './src/registry/screens';
import { ScreenDirectoryOverlay } from './src/components/ScreenDirectoryModal';

const AppContent: React.FC = () => {
  const { currentId } = useNav();
  const ActiveScreen = SCREEN_MAP[currentId].Component;

  return (
    <View style={{ flex: 1 }}>
      <ActiveScreen />
      <ScreenDirectoryOverlay />
    </View>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <NavigationProvider>
        <AppContent />
      </NavigationProvider>
    </SafeAreaProvider>
  );
}
