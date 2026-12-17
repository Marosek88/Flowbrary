import { Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Brand, Spacing } from '@/constants/theme';
import { useLibrary } from '@/lib/library-store';

export default function ContainerScreen() {
  const { containerId } = useLocalSearchParams<{ containerId: string }>();
  const { getContainer } = useLibrary();
  const container = getContainer(containerId);

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ title: container?.name ?? 'Container' }} />
      <ThemedView type="backgroundElement" style={styles.placeholder}>
        <ThemedView style={styles.badge}>
          <ThemedText type="subtitle" style={styles.badgeText}>
            {'\u{1F4F7}'}
          </ThemedText>
        </ThemedView>
        <ThemedText type="subtitle" style={styles.centerText}>
          {container?.name ?? 'Container'}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary" style={styles.centerText}>
          This is where the camera comes in - taking photos of the shelf, matching spines to
          books, and building the list of what&apos;s inside. Coming in a follow-up.
        </ThemedText>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.three,
  },
  placeholder: {
    flex: 1,
    borderRadius: Spacing.three,
    padding: Spacing.four,
    gap: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerText: {
    textAlign: 'center',
  },
  badge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Brand.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#ffffff',
  },
});
