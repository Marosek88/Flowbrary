import { usePathname, useRouter } from 'expo-router';
import { TabList, TabSlot, TabTrigger, Tabs, type TabTriggerSlotProps } from 'expo-router/ui';
import { useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActionPanel } from './action-panel';
import { HeaderLogo } from './header-logo';
import { MagicButton } from './magic-button';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { TabInfo, type TabName } from '@/constants/tabs';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { PageTransitionProvider, usePageTransition } from '@/lib/page-transition';

// Our own bar on every platform: system tab bars have no raised center button and always need
// one tab selected, which the welcome screen at / does not have. See docs/decisions/0004.
export default function AppTabs() {
  return (
    <PageTransitionProvider>
      <AppTabsContent />
    </PageTransitionProvider>
  );
}

function AppTabsContent() {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const pathname = usePathname();
  // The page the panel was opened on. Moving to another page (a tab, Open Notes) closes it,
  // without an effect: it only shows while you are still where you opened it.
  const [panelPath, setPanelPath] = useState<string | null>(null);
  const panelOpen = panelPath === pathname;
  // Stays true while the panel slides away after closing, so it can animate out.
  const [panelMounted, setPanelMounted] = useState(false);
  const openPanel = () => {
    setPanelPath(pathname);
    setPanelMounted(true);
  };
  const closePanel = () => setPanelPath(null);

  return (
    <Tabs style={styles.tabs}>
      {/* The panel covers the page but not the bar, so the bar stays usable while it is open. */}
      <View style={styles.page}>
        <TabSlot style={styles.slot} />
        <HeaderLogo />
        {panelMounted && (
          <ActionPanel
            open={panelOpen}
            onClose={closePanel}
            onClosed={() => setPanelMounted(false)}
          />
        )}
      </View>

      <ThemedView
        style={[
          styles.bar,
          { borderTopColor: theme.backgroundSelected, paddingBottom: insets.bottom + Spacing.one },
        ]}>
        <View role="tablist" style={styles.barContent}>
          <BarTab name="library" />
          <BarTab name="search" />
          <View style={styles.item}>
            <MagicButton
              open={panelOpen}
              onPress={panelOpen ? closePanel : openPanel}
            />
          </View>
          <BarTab name="notes" />
          <BarTab name="profile" />
        </View>
      </ThemedView>

      {/* Declares the routes; the visible triggers above switch to them by name. */}
      <TabList style={styles.routes}>
        <TabTrigger name="index" href="/" />
        <TabTrigger name="library" href="/library" />
        <TabTrigger name="search" href="/search" />
        <TabTrigger name="notes" href="/notes" />
        <TabTrigger name="profile" href="/profile" />
      </TabList>
    </Tabs>
  );
}

function BarTab({ name }: { name: TabName }) {
  return (
    <TabTrigger name={name} asChild>
      <TabButton tab={name} />
    </TabTrigger>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'> & { tab: TabName };

function TabButton({ tab, isFocused, onPress, ...props }: TabButtonProps) {
  const theme = useTheme();
  const { leaveWelcome, switchTab } = usePageTransition();
  const router = useRouter();
  const { label, icon: Icon } = TabInfo[tab];

  return (
    <Pressable
      {...props}
      // From the welcome screen its exit animation plays first; between tabs the page cross-fades.
      // Tapping the tab you are on works as usual (for example back to the top of Library).
      // When animating, the press is stopped (on web it is a link) and the tab opens afterwards.
      onPress={(event) => {
        if (isFocused) return onPress?.(event);
        event.preventDefault();
        const go = () => router.navigate(`/${tab}`);
        if (!leaveWelcome(go)) switchTab(go);
      }}
      role="tab"
      aria-selected={!!isFocused}
      style={({ pressed }) => [
        styles.item,
        styles.tab,
        isFocused && { backgroundColor: theme.tintSoft },
        pressed && styles.pressed,
      ]}>
      <Icon
        size={24}
        color={isFocused ? theme.tint : theme.textSecondary}
        strokeWidth={isFocused ? 2.25 : 1.75}
      />
      <ThemedText
        numberOfLines={1}
        themeColor={isFocused ? 'tint' : 'textSecondary'}
        style={[styles.label, isFocused && styles.labelFocused]}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
  slot: {
    flex: 1,
  },
  bar: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: Spacing.two,
    alignItems: 'center',
  },
  barContent: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: 520,
    paddingHorizontal: Spacing.two,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.half,
  },
  tab: {
    marginHorizontal: Spacing.one,
    paddingVertical: Spacing.one + Spacing.half,
    borderRadius: Spacing.three,
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
  },
  labelFocused: {
    fontWeight: 700,
  },
  pressed: {
    opacity: 0.7,
  },
  routes: {
    display: 'none',
  },
});
