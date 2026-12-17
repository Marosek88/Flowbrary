import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { TabInfo, type TabName } from '@/constants/tabs';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type TabScreenProps = {
  tab: TabName;
  children: ReactNode;
};

// The top level page of a tab: its icon and title at the top left, content below in a centered
// column. The tab bar takes care of the bottom safe area.
export function TabScreen({ tab, children }: TabScreenProps) {
  const theme = useTheme();
  const { title, icon: Icon } = TabInfo[tab];

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <View style={styles.header}>
          <Icon size={26} color={theme.tint} strokeWidth={2} />
          <ThemedText accessibilityRole="header" style={styles.title}>
            {title}
          </ThemedText>
        </View>
        {children}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two + Spacing.half,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.two,
  },
  title: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: 700,
  },
});
