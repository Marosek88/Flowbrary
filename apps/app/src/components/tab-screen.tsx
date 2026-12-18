import { useFocusEffect } from 'expo-router';
import { useCallback, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { headerLogoSpace, tabHeaderStyles } from './header-logo';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { TabInfo, type TabName } from '@/constants/tabs';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { usePageTransition } from '@/lib/page-transition';

type TabScreenProps = {
  tab: TabName;
  /** One short line under the title. */
  subtitle?: string;
  children: ReactNode;
};

// The top level page of a tab: its icon and title at the top left, room for the logo at the top
// right, content below in a centered column. The tab bar takes care of the bottom safe area. Arriving
// from the welcome screen, everything but the logo fades in (src/lib/page-transition.tsx).
export function TabScreen({ tab, subtitle, children }: TabScreenProps) {
  const theme = useTheme();
  const { title, icon: Icon } = TabInfo[tab];
  const { pageOpacity, pageArrived } = usePageTransition();
  useFocusEffect(useCallback(() => pageArrived(), [pageArrived]));
  const fade = useAnimatedStyle(() => ({ opacity: pageOpacity.get() }));

  return (
    <ThemedView style={tabHeaderStyles.container}>
      <SafeAreaView edges={['top', 'left', 'right']} style={tabHeaderStyles.safeArea}>
        <View style={tabHeaderStyles.header}>
          <Animated.View style={[styles.titleGroup, fade]}>
            <Icon size={28} color={theme.tint} strokeWidth={2} />
            <ThemedText accessibilityRole="header" numberOfLines={1} style={styles.title}>
              {title}
            </ThemedText>
          </Animated.View>
          {/* Room for the logo, which sits above every page (see header-logo.tsx). */}
          <View style={styles.logoSpace} />
        </View>
        <Animated.View style={[styles.content, fade]}>
          {subtitle && (
            <ThemedText themeColor="textSecondary" style={styles.subtitle}>
              {subtitle}
            </ThemedText>
          )}
          {children}
        </Animated.View>
      </SafeAreaView>
    </ThemedView>
  );
}


const styles = StyleSheet.create({
  titleGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three - Spacing.one,
  },
  content: {
    flex: 1,
  },
  logoSpace: {
    width: headerLogoSpace,
  },
  title: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: 700,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 22,
    paddingHorizontal: Spacing.three,
    marginTop: -Spacing.one,
    marginBottom: Spacing.two,
  },
});
