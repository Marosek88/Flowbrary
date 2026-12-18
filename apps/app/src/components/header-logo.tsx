import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { usePageTransition } from '@/lib/page-transition';

// The logo file is 1536 x 1024 with a #FEFEFE background, and the artwork fills about the middle
// 69% of it. These sizes give a box whose artwork matches the page title's height, with negative
// margins so the empty edges of the image don't push the header taller or away from the edge.
const ASPECT = 1536 / 1024;
const ARTWORK_SHARE = 0.69;

export const HeaderLogoSize = {
  /** Next to a tab page's title (28 / 36 type). */
  page: 52,
  /** In a stack page's header (rooms and containers). */
  stack: 42,
} as const;

/** The box a header logo occupies, shared with the welcome screen's flight to the corner. */
export function headerLogoBox(height: number) {
  const width = height * ASPECT;
  const spare = (height - height * ARTWORK_SHARE) / 2;
  return {
    width,
    height,
    marginVertical: -spare,
    // The image's own right margin, so the artwork lines up with the page's content edge.
    marginRight: -width * (238 / 1536),
  };
}

type HeaderLogoProps = {
  height?: number;
};

// The Flowbrary logo in the top right corner of every page except the welcome screen. Tapping it
// goes back to the welcome screen, with the logo flying back to the middle.
export function HeaderLogo({ height = HeaderLogoSize.page }: HeaderLogoProps) {
  const router = useRouter();
  const { goHome } = usePageTransition();

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel="Flowbrary home"
      onPress={(event) => {
        // On web this is a link-like element; the trip home is ours to run.
        event.preventDefault();
        goHome(() => router.navigate('/'));
      }}
      style={({ pressed }) => [headerLogoBox(height), pressed && styles.pressed]}>
      <Image
        source={require('@/assets/images/brand/flowbrary-logo.png')}
        style={styles.image}
        contentFit="contain"
        accessible={false}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  image: {
    width: '100%',
    height: '100%',
  },
  pressed: {
    opacity: 0.7,
  },
});
