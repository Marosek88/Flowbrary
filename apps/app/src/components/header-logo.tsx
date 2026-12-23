import { Image } from 'expo-image';
import { usePathname, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { StageBadge } from '@/components/stage-badge';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { usePageTransition } from '@/lib/page-transition';

// The logo file is 1536 x 1024 with a #FEFEFE background, and the artwork fills about the middle
// 69% of it. This box's artwork matches a tab page title's height, with negative margins so the
// empty edges of the image don't push the header taller or away from the edge.
const ASPECT = 1536 / 1024;
const ARTWORK_SHARE = 0.69;
const HEIGHT = 52;
const WIDTH = HEIGHT * ASPECT;

/** The box the header logo occupies, shared with the welcome screen's flight to the corner. */
export const headerLogoBox = {
  width: WIDTH,
  height: HEIGHT,
  marginVertical: -(HEIGHT - HEIGHT * ARTWORK_SHARE) / 2,
  // The image's own right margin, so the artwork lines up with the page's content edge.
  marginRight: -WIDTH * (238 / 1536),
};

/** How much room to leave for the logo at the right of a header (a tab page's or a room's). */
export const headerLogoSpace = headerLogoBox.width + headerLogoBox.marginRight;

// The Flowbrary logo in the top right corner of every page except the welcome screen. It is one
// logo above all the pages, not part of each page, so it never moves or changes size between them
// (a room's header is laid out differently from a tab page's). Pages leave room for it. Tapping it
// goes back to the welcome screen, with the logo flying back to the middle.
export function HeaderLogo() {
  const router = useRouter();
  const pathname = usePathname();
  const { goHome } = usePageTransition();

  // The welcome screen has its own logo, which flies to and from this spot.
  if (pathname === '/') return null;

  return (
    <View style={[StyleSheet.absoluteFill, styles.layer]} pointerEvents="box-none">
      <SafeAreaView
        edges={['top', 'left', 'right']}
        style={tabHeaderStyles.safeArea}
        pointerEvents="box-none">
        <View style={tabHeaderStyles.header} pointerEvents="box-none">
          <View style={styles.spacer} pointerEvents="none" />
          <StageBadge />
          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Flowbrary home"
            onPress={(event) => {
              // On web this is a link-like element; the trip home is ours to run.
              event.preventDefault();
              goHome(() => router.navigate('/'));
            }}
            style={({ pressed }) => [headerLogoBox, pressed && styles.pressed]}>
            <Image
              source={require('@/assets/images/brand/flowbrary-logo.png')}
              style={styles.image}
              contentFit="contain"
              accessible={false}
            />
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

/** The page frame and header row, shared by tab pages, this logo and the welcome screen's landing spot. */
export const tabHeaderStyles = StyleSheet.create({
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
    gap: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.two,
  },
});

const styles = StyleSheet.create({
  layer: {
    alignItems: 'center',
  },
  spacer: {
    flex: 1,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  pressed: {
    opacity: 0.7,
  },
});
