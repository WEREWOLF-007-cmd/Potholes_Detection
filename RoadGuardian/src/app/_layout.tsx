import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';
import { ThemeProvider, DarkTheme as NavigationDarkTheme, DefaultTheme as NavigationDefaultTheme } from '@react-navigation/native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppNavigator from '@/navigation/AppNavigator';
import { AuthProvider } from '@/context/AuthContext';
import { SettingsProvider, useSettings } from '@/context/SettingsContext';

SplashScreen.preventAutoHideAsync();

function RootLayoutContent() {
  const systemScheme = useColorScheme();
  const { settings } = useSettings();
  const isDark = settings.theme === 'system' ? systemScheme === 'dark' : settings.theme === 'dark';

  return (
    <ThemeProvider value={isDark ? NavigationDarkTheme : NavigationDefaultTheme}>
      <AnimatedSplashOverlay />
      <AppNavigator />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <SettingsProvider>
      <AuthProvider>
        <RootLayoutContent />
      </AuthProvider>
    </SettingsProvider>
  );
}
