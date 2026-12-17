import { Image } from 'expo-image';
import { useSyncExternalStore } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { pickWelcomeMessage } from '@/constants/welcome-messages';

// The source file has a baked-in white background (no transparency), so it sits on a plain
// white plate here rather than directly on the themed background - keeps it legible in dark mode.
const LOGO_ASPECT_RATIO = 1536 / 1024;

// Picked once per app open. The web build is prerendered, so the page starts with a blank line
// (a non-breaking space, to hold the height) and the greeting fills in on the client: a random
// pick in the prerendered HTML would not match the client's and React would throw the page away.
const greeting = pickWelcomeMessage();
const subscribe = () => () => {};
const getGreeting = () => greeting;
const getServerGreeting = () => '\u00A0';

// The home route (/). It only welcomes - the tab bar is how you choose where to go.
export function WelcomeScreen() {
  const message = useSyncExternalStore(subscribe, getGreeting, getServerGreeting);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.heroSection}>
          <ThemedView style={styles.logoPlate}>
            <Image
              source={require('@/assets/images/brand/flowbrary-logo.png')}
              style={styles.logo}
              contentFit="contain"
            />
          </ThemedView>
          <ThemedText type="small" themeColor="textSecondary" style={styles.subtitle}>
            {message}
          </ThemedText>
        </ThemedView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    flexDirection: 'row',
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,
  },
  heroSection: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    gap: Spacing.three,
    alignSelf: 'stretch',
  },
  logoPlate: {
    backgroundColor: '#ffffff',
    borderRadius: Spacing.four,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    alignSelf: 'stretch',
  },
  logo: {
    width: '100%',
    aspectRatio: LOGO_ASPECT_RATIO,
  },
  subtitle: {
    textAlign: 'center',
  },
});
