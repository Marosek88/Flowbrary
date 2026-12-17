import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

type MeRow = {
  label: string;
  value: string;
};

// Static placeholder rows, matching the clickable prototype. Real profile/settings data (and a
// way to change the default Quick Add action) comes once there's a backend to hold it.
const rows: MeRow[] = [
  { label: 'Profile', value: 'Marek' },
  { label: 'Default Quick Add action', value: 'Camera (tap to change)' },
  { label: 'Export library', value: 'CSV / JSON' },
  { label: 'About Flowbrary', value: 'v0.1 prototype' },
];

export default function MeScreen() {
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content}>
          <ThemedText type="title" style={styles.title}>
            Me
          </ThemedText>
          {rows.map((row) => (
            <ThemedView type="backgroundElement" style={styles.row} key={row.label}>
              <ThemedText type="smallBold">{row.label}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {row.value}
              </ThemedText>
            </ThemedView>
          ))}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    padding: Spacing.three,
  },
  title: {
    fontSize: 22,
    marginBottom: Spacing.three,
  },
  row: {
    gap: Spacing.half,
    borderRadius: Spacing.three,
    padding: Spacing.three,
    marginBottom: Spacing.two,
  },
});
