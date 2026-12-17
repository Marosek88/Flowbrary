import { Image } from 'expo-image';
import { useSyncExternalStore } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Brand, MaxContentWidth, Spacing } from '@/constants/theme';
import { pickWelcomeMessage } from '@/constants/welcome-messages';

// The source file has a baked-in #FEFEFE background (no transparency): the page uses the same
// color so its edge doesn't show, and the color washes sit below it, at the bottom of the screen.
const LOGO_ASPECT_RATIO = 1536 / 1024;

// Picked once per app open. The web build is prerendered, so the page starts with a blank line
// (a non-breaking space, to hold the height) and the greeting fills in on the client: a random
// pick in the prerendered HTML would not match the client's and React would throw the page away.
const greeting = pickWelcomeMessage();
const subscribe = () => () => {};
const getGreeting = () => greeting;
const getServerGreeting = () => ' ';

// The home route (/). It only welcomes - the tab bar is how you choose where to go.
export function WelcomeScreen() {
  const message = useSyncExternalStore(subscribe, getGreeting, getServerGreeting);

  return (
    <ThemedView style={[styles.container, styles.logoBackground]}>
      <ColorWashes />
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <Image
          source={require('@/assets/images/brand/flowbrary-logo.png')}
          style={styles.logo}
          contentFit="contain"
          accessibilityLabel="Flowbrary"
        />
        <ThemedText accessibilityRole="header" style={styles.greeting}>
          {message}
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.supporting}>
          Keep track of your books, notes and reading - all in one place.
        </ThemedText>
      </SafeAreaView>
    </ThemedView>
  );
}

// Soft periwinkle and teal glows along the bottom edge, echoing the logo's pages.
function ColorWashes() {
  return (
    <View style={styles.washes} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 400 220" preserveAspectRatio="none">
        <Defs>
          <RadialGradient id="wash-left" cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor={Brand.periwinkle} stopOpacity="0.28" />
            <Stop offset="1" stopColor={Brand.periwinkle} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="wash-right" cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor={Brand.teal} stopOpacity="0.3" />
            <Stop offset="1" stopColor={Brand.teal} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Ellipse cx="90" cy="200" rx="200" ry="120" fill="url(#wash-left)" />
        <Ellipse cx="320" cy="190" rx="210" ry="130" fill="url(#wash-right)" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  logoBackground: {
    backgroundColor: '#FEFEFE',
  },
  washes: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 220,
  },
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.five,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
    paddingBottom: Spacing.six,
  },
  logo: {
    width: '100%',
    maxWidth: 340,
    aspectRatio: LOGO_ASPECT_RATIO,
  },
  greeting: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: 800,
    textAlign: 'center',
    maxWidth: 360,
  },
  supporting: {
    fontSize: 16,
    lineHeight: 23,
    textAlign: 'center',
    maxWidth: 320,
  },
});
