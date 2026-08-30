import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, useTheme } from '../theme/ThemeContext';
import { getDatabase } from '../database/sqlite';
import { SafeAreaProvider } from 'react-native-safe-area-context';

function RootLayoutNav() {
  const { isDark } = useTheme();

  useEffect(() => {
    // Warm up DB asynchronously
    getDatabase().catch((err) => console.error('Database warm-up failed:', err));
  }, []);

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="exams"
          options={{ headerShown: false, presentation: 'card' }}
        />
        <Stack.Screen
          name="attendance"
          options={{ headerShown: false, presentation: 'card' }}
        />
        <Stack.Screen
          name="gpa"
          options={{ headerShown: false, presentation: 'card' }}
        />
        <Stack.Screen
          name="progress"
          options={{ headerShown: false, presentation: 'card' }}
        />
        <Stack.Screen
          name="settings"
          options={{ headerShown: false, presentation: 'card' }}
        />
        <Stack.Screen
          name="subject/[id]"
          options={{ headerShown: false, presentation: 'card' }}
        />
        <Stack.Screen
          name="study/[id]"
          options={{ headerShown: false, presentation: 'fullScreenModal' }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <RootLayoutNav />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
