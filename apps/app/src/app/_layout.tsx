import { DarkTheme, DefaultTheme, ThemeProvider, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { LibraryProvider } from '@/lib/library-store';
import { NotesProvider } from '@/lib/notes-store';
import { devAppTitle, isDevStage } from '@/lib/stage';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const pathname = usePathname();

  // The dev build names its browser tab, on every page. expo-router's Head only applies on the page
  // in focus, which left the welcome page untitled, so set it here and again after each move.
  useEffect(() => {
    if (Platform.OS === 'web' && isDevStage) document.title = devAppTitle;
  }, [pathname]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      <LibraryProvider>
        <NotesProvider>
          <AppTabs />
        </NotesProvider>
      </LibraryProvider>
    </ThemeProvider>
  );
}
