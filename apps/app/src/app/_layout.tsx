import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useState } from 'react';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { WelcomeScreen } from '@/components/welcome-screen';
import { useColorScheme } from '@/hooks/use-color-scheme';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const colorScheme = useColorScheme();
  // Gates the welcome splash in front of the tab bar: the splash isn't a tab or a route of its
  // own, so there's nothing for a tab bar to show until "Enter My Library" is tapped. Resets
  // each app open (no persistence) - matches the prototype.
  const [entered, setEntered] = useState(false);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      {entered ? <AppTabs /> : <WelcomeScreen onEnter={() => setEntered(true)} />}
    </ThemeProvider>
  );
}
