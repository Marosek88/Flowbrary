import { Stack } from 'expo-router';
import { View } from 'react-native';

import { headerLogoSpace } from '@/components/header-logo';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

// Library's list sits under every room and container, so a page opened from its address (a
// bookmark, a reload) still has a way back.
export const unstable_settings = { anchor: 'index' };

export default function LibraryLayout() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        headerTitleStyle: { color: colors.text },
        // Room for the logo, which sits above every page (see header-logo.tsx).
        headerRight: () => <View style={{ width: headerLogoSpace }} />,
      }}>
      <Stack.Screen name="index" options={{ title: 'My Library', headerShown: false }} />
      <Stack.Screen name="room/[roomId]/index" />
      <Stack.Screen name="room/[roomId]/container/[containerId]" />
    </Stack>
  );
}
