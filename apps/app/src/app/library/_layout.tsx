import { Stack } from 'expo-router';
import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';
import { LibraryProvider } from '@/lib/library-store';

export default function LibraryLayout() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  return (
    <LibraryProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          headerShadowVisible: false,
          headerTitleStyle: { color: colors.text },
        }}>
        <Stack.Screen name="index" options={{ title: 'My Library' }} />
        <Stack.Screen name="room/[roomId]/index" />
        <Stack.Screen name="room/[roomId]/container/[containerId]" />
      </Stack>
    </LibraryProvider>
  );
}
