import type { LucideIcon } from 'lucide-react-native';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { CardShadow, Spacing, Tones } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type EntityRowProps = {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  /** Position in its list; picks the icon tile's tint so neighbors alternate. */
  index: number;
  onPress: () => void;
};

// A room or container card: tinted icon tile, name, a short summary and a chevron.
export function EntityRow({ icon: Icon, title, subtitle, index, onPress }: EntityRowProps) {
  const theme = useTheme();
  const tone = Tones[index % Tones.length];

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => pressed && styles.pressed}>
      <ThemedView type="card" style={[styles.row, { borderColor: theme.border }]}>
        <View style={[styles.tile, { backgroundColor: tone.background }]}>
          <Icon size={26} color={tone.icon} strokeWidth={1.75} />
        </View>
        <View style={styles.textGroup}>
          <ThemedText style={styles.title}>{title}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {subtitle}
          </ThemedText>
        </View>
        <ChevronRight size={20} color={theme.textSecondary} strokeWidth={2} />
      </ThemedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.7,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderRadius: Spacing.three + Spacing.one,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three - Spacing.one,
    boxShadow: CardShadow,
  },
  tile: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textGroup: {
    flex: 1,
    gap: Spacing.half,
  },
  title: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: 700,
  },
});
