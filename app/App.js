import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigation from './src/navigation/navigation';
import { PersistenceProvider } from './src/storage/useMeasthriPersistence';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <PersistenceProvider>
        <AppNavigation />
      </PersistenceProvider>
    </SafeAreaProvider>
  );
}