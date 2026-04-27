import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import FloatingAvatar from '@/components/FloatingAvatar';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { AppProvider } from '@/context/AppContext';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const pathname = usePathname();
  const currentScreen = pathname.includes('/goals')
    ? 'goals'
    : pathname.includes('/profile')
      ? 'profile'
      : pathname.includes('/chat')
        ? 'chat'
        : 'dashboard';

  return (
    <AppProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        </Stack>
        <FloatingAvatar currentScreen={currentScreen} />
        <StatusBar style="auto" />
      </ThemeProvider>
    </AppProvider>
  );
}
