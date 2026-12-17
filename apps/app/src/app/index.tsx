import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { WebBadge } from '@/components/web-badge';
import { BottomTabInset, Brand, MaxContentWidth, Spacing } from '@/constants/theme';
import { pickWelcomeMessage } from '@/constants/welcome-messages';

// The source file has a baked-in white background (no transparency), so it sits on a plain
// white plate here rather than directly on the themed background - keeps it legible in dark mode.
const LOGO_ASPECT_RATIO = 1536 / 1024;

export default function HomeScreen() {
  // Lazy initializer so the greeting is picked once per time this screen mounts (app open /
  // tab revisit after navigating away), not re-rolled on every re-render.
  const [greeting] = useState(pickWelcomeMessage);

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
            {greeting}
          </ThemedText>
        </ThemedView>

        <Link href="/library" asChild>
          <Pressable style={({ pressed }) => pressed && styles.pressed}>
            <ThemedView style={styles.cta}>
              <ThemedText type="smallBold" style={styles.ctaText}>
                Enter My Library
              </ThemedText>
            </ThemedView>
          </Pressable>
        </Link>

        {Platform.OS === 'web' && <WebBadge />}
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
    gap: Spacing.five,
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
  pressed: {
    opacity: 0.7,
  },
  cta: {
    backgroundColor: Brand.navy,
    borderRadius: Spacing.five,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.five,
  },
  ctaText: {
    color: '#ffffff',
  },
});
