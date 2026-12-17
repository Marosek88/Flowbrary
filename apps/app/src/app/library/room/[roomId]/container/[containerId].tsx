import { Stack, useLocalSearchParams } from 'expo-router';
import Camera from 'lucide-react-native/icons/camera';
import { ScrollView, StyleSheet } from 'react-native';

import { HeaderTitle } from '@/components/header-title';
import { PlaceNotes } from '@/components/place-notes';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Brand, MaxContentWidth, Spacing } from '@/constants/theme';
import { useLibrary } from '@/lib/library-store';
import { containerIcon } from '@/lib/place-icons';

export default function ContainerScreen() {
  const { containerId } = useLocalSearchParams<{ containerId: string }>();
  const { getContainer } = useLibrary();
  const container = getContainer(containerId);

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen
        options={{
          title: container?.name ?? 'Container',
          headerTitle: () => (
            <HeaderTitle icon={containerIcon(container?.name ?? '')} title={container?.name ?? 'Container'} />
          ),
        }}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <ThemedView type="backgroundElement" style={styles.placeholder}>
          <ThemedView style={styles.badge}>
            <Camera size={28} color="#ffffff" strokeWidth={1.75} />
          </ThemedView>
          <ThemedText style={styles.title}>No books here yet</ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={styles.centerText}>
            This is where the camera comes in - taking photos of the shelf, matching spines to
            books, and building the list of what&apos;s inside. Coming in a follow-up.
          </ThemedText>
        </ThemedView>
        <PlaceNotes placeId={containerId} />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    padding: Spacing.three,
    paddingBottom: Spacing.five,
  },
  placeholder: {
    borderRadius: Spacing.three,
    paddingVertical: Spacing.five,
    paddingHorizontal: Spacing.four,
    gap: Spacing.two,
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: 700,
    marginTop: Spacing.two,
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
});
