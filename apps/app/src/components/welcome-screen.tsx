import { Image } from 'expo-image';
import { useFocusEffect } from 'expo-router';
import {
  useCallback,
  useEffect,
  useRef,
  useSyncExternalStore,
  type ComponentRef,
  type RefObject,
} from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';

import { HeaderLogoSize, headerLogoBox } from '@/components/header-logo';
import { tabHeaderStyles } from '@/components/tab-screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Brand, MaxContentWidth, Spacing } from '@/constants/theme';
import { pickWelcomeMessage } from '@/constants/welcome-messages';
import { usePageTransition } from '@/lib/page-transition';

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

const flyTiming = { duration: 560, easing: Easing.inOut(Easing.cubic) };

type Flight = { x: number; y: number; scale: number };
type ViewHandle = ComponentRef<typeof View>;

// The home route (/). It only welcomes - the tab bar is how you choose where to go. Choosing a
// tab plays its exit: the logo flies to the top right corner, shrinking to the size it has in
// every page's header, while the greeting and the glow fade out. The tab then fades in around it.
export function WelcomeScreen() {
  const message = useSyncExternalStore(subscribe, getGreeting, getServerGreeting);
  const { setWelcomeExit, isReturning, takeReturn } = usePageTransition();

  const logoRef = useRef<ViewHandle>(null);
  const targetRef = useRef<ViewHandle>(null);
  const flight = useSharedValue<Flight>({ x: 0, y: 0, scale: 1 });
  // 0 is the welcome screen as it rests; 1 is the logo in the header corner with the rest gone.
  // Coming back from a page (its header logo was tapped), it starts at 1 and plays back to 0.
  const progress = useSharedValue(isReturning() ? 1 : 0);
  // Hides the logo until its corner position is measured, on a trip back to a fresh screen.
  const logoShown = useSharedValue(isReturning() ? 0 : 1);

  // Ready on every visit (the tab keeps this screen mounted), and gone while elsewhere.
  useFocusEffect(
    useCallback(() => {
      if (takeReturn()) {
        progress.set(1);
        measureFlight(logoRef.current, targetRef.current).then((measured) => {
          flight.set(measured);
          logoShown.set(1);
          progress.set(withTiming(0, flyTiming));
        });
      } else {
        progress.set(0);
        logoShown.set(1);
      }
      setWelcomeExit(
        () =>
          new Promise<void>((resolve) => {
            measureFlight(logoRef.current, targetRef.current).then((measured) => {
              flight.set(measured);
              progress.set(
                withTiming(1, flyTiming, (finished) => {
                  if (finished) scheduleOnRN(resolve);
                }),
              );
            });
          }),
      );
      return () => setWelcomeExit(null);
    }, [flight, logoShown, progress, setWelcomeExit, takeReturn]),
  );

  const logoStyle = useAnimatedStyle(() => {
    const p = progress.get();
    const { x, y, scale } = flight.get();
    return {
      opacity: logoShown.get(),
      transform: [
        { translateX: x * p },
        { translateY: y * p },
        { scale: interpolate(p, [0, 1], [1, scale]) },
      ],
    };
  });
  // The rest is gone well before the logo lands, so the page fades into a calm screen.
  const restStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0, 0.6], [1, 0], 'clamp'),
  }));

  return (
    <ThemedView style={[styles.container, styles.logoBackground]}>
      <Animated.View style={[StyleSheet.absoluteFill, restStyle]} pointerEvents="none">
        <ColorWashes />
      </Animated.View>
      <LandingSpot targetRef={targetRef} />
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        {/* Measured on the still outer box, so a logo already in flight measures true. */}
        <View ref={logoRef} style={styles.logo}>
          <Animated.View style={[styles.logoImage, logoStyle]}>
            <Image
              source={require('@/assets/images/brand/flowbrary-logo.png')}
              style={styles.logoImage}
              contentFit="contain"
              accessibilityLabel="Flowbrary"
            />
          </Animated.View>
        </View>
        <Animated.View style={[styles.words, restStyle]}>
          <ThemedText accessibilityRole="header" style={styles.greeting}>
            {message}
          </ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.supporting}>
            Keep track of your books, notes and reading - all in one place.
          </ThemedText>
        </Animated.View>
      </SafeAreaView>
    </ThemedView>
  );
}

// An invisible copy of a tab page's header, laid out the same way, marking where the logo sits
// on every page. Measuring it, rather than repeating the numbers, keeps the landing exact.
function LandingSpot({ targetRef }: { targetRef: RefObject<ViewHandle | null> }) {
  return (
    <View style={[StyleSheet.absoluteFill, styles.landing]} pointerEvents="none" aria-hidden>
      <SafeAreaView edges={['top', 'left', 'right']} style={tabHeaderStyles.safeArea}>
        <View style={tabHeaderStyles.header}>
          <View style={styles.landingSpacer} />
          <View ref={targetRef} style={headerLogoBox(HeaderLogoSize.page)} />
        </View>
      </SafeAreaView>
    </View>
  );
}

type Box = { x: number; y: number; width: number; height: number };

function measure(view: ViewHandle | null) {
  return new Promise<Box | null>((resolve) => {
    if (!view) return resolve(null);
    view.measureInWindow((x, y, width, height) => resolve({ x, y, width, height }));
  });
}

// How far the logo has to move, and how much to shrink, to cover the landing spot. Both boxes
// hold the same image at the same aspect ratio, so matching widths and centers is enough.
async function measureFlight(logo: ViewHandle | null, target: ViewHandle | null): Promise<Flight> {
  const [from, to] = await Promise.all([measure(logo), measure(target)]);
  if (!from || !to || from.width === 0) return { x: 0, y: 0, scale: 1 };
  return {
    x: to.x + to.width / 2 - (from.x + from.width / 2),
    y: to.y + to.height / 2 - (from.y + from.height / 2),
    scale: to.width / from.width,
  };
}

// Soft periwinkle and teal glows along the bottom edge, echoing the logo's pages. They drift
// slowly in opposite directions and breathe a little, so the two colors seem to flow into each
// other. Reanimated follows the system's reduce-motion setting.
function ColorWashes() {
  return (
    <View style={styles.washes} pointerEvents="none">
      <Glow
        id="wash-left"
        color={Brand.periwinkle}
        opacity={0.4}
        ellipse={{ cx: 210, cy: 200, rx: 200, ry: 120 }}
        drift={140}
        duration={6000}
      />
      <Glow
        id="wash-right"
        color={Brand.teal}
        opacity={0.42}
        ellipse={{ cx: 440, cy: 190, rx: 210, ry: 130 }}
        drift={-160}
        duration={8000}
      />
    </View>
  );
}

type GlowProps = {
  id: string;
  color: string;
  opacity: number;
  /** In the glow's 640 x 220 box, which is 1.6 times the screen's width and centered on it. */
  ellipse: { cx: number; cy: number; rx: number; ry: number };
  /** How far it drifts sideways, in points; the sign sets which way it goes first. */
  drift: number;
  /** One sweep in milliseconds; it then sweeps back. */
  duration: number;
};

function Glow({ id, color, opacity, ellipse, drift, duration }: GlowProps) {
  const phase = useSharedValue(0);

  useEffect(() => {
    phase.set(
      withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }), -1, true),
    );
  }, [phase, duration]);

  const style = useAnimatedStyle(() => ({
    opacity: interpolate(phase.get(), [0, 1], [0.5, 1]),
    transform: [{ translateX: interpolate(phase.get(), [0, 1], [-drift / 2, drift / 2]) }],
  }));

  // The box is wider than the screen so the glow's soft edges never show a straight cut-off
  // while it drifts.
  return (
    <Animated.View style={[styles.glow, style]}>
      <Svg width="100%" height="100%" viewBox="0 0 640 220" preserveAspectRatio="none">
        <Defs>
          <RadialGradient id={id} cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor={color} stopOpacity={opacity} />
            <Stop offset="1" stopColor={color} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Ellipse {...ellipse} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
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
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '-30%',
    width: '160%',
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
    // Above the words, so it stays visible as it flies over them.
    zIndex: 1,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  words: {
    alignItems: 'center',
    gap: Spacing.three,
  },
  landing: {
    alignItems: 'center',
    opacity: 0,
  },
  landingSpacer: {
    flex: 1,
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
