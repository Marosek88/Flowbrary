import { StyleSheet, Text, View } from 'react-native';

import { isDevStage } from '@/lib/stage';

// A small "DEV" label beside the header logo on the dev build, so it can't be mistaken for prod
// (ADR 0016). Renders nothing on prod.
export function StageBadge() {
  if (!isDevStage) return null;

  return (
    <View
      style={styles.badge}
      accessibilityRole="text"
      accessibilityLabel="Development version"
      pointerEvents="none">
      <Text style={styles.label}>DEV</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'center',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    // Orange, like the dev favicon; white text on it passes contrast for bold small text.
    backgroundColor: '#C2410C',
  },
  label: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
});
