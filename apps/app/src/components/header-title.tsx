import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from './themed-text';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Title for a stack page header (a room or container): its icon next to its name, as on the tabs.
export function HeaderTitle({ icon: Icon, title }: { icon: LucideIcon; title: string }) {
  const theme = useTheme();

  return (
    <View style={styles.row}>
      <Icon size={20} color={theme.tint} strokeWidth={2} />
      <ThemedText accessibilityRole="header" numberOfLines={1} style={styles.title}>
        {title}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    flexShrink: 1,
  },
  title: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: 700,
    flexShrink: 1,
  },
});
