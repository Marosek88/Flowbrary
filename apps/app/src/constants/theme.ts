/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

/**
 * Flowbrary brand colors, sampled from the logo (navy "Flow" wordmark, teal "brary" wordmark,
 * periwinkle from the open-book mark's gradient). Theme-independent - use `tint` below for
 * text/icons that need to stay legible on both light and dark backgrounds.
 */
export const Brand = {
  navy: '#0B4581',
  teal: '#1CCFCB',
  periwinkle: '#7D8EF1',
  // The logo's purple-to-teal gradient, deepened so a white icon on top stays readable.
  magicStart: '#6A5BE2',
  magicEnd: '#0E93A3',
} as const;

export const Colors = {
  light: {
    text: '#14233A',
    background: '#ffffff',
    backgroundElement: '#F2F5FA',
    backgroundSelected: '#DDE4F0',
    textSecondary: '#586479',
    card: '#ffffff',
    border: '#E4E9F2',
    tintSoft: '#E6EDF8',
    // Navy reads well on the light backgrounds above; teal does not (fails contrast on white).
    tint: Brand.navy,
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
    card: '#17191C',
    border: '#2E3135',
    tintSoft: '#123B44',
    // Teal reads well on the dark backgrounds above; navy does not (too close to black).
    tint: Brand.teal,
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const MaxContentWidth = 800;

/** Soft lift for cards and the raised button; boxShadow works on web, iOS and Android here. */
export const CardShadow = '0 1px 2px rgba(20, 35, 58, 0.05), 0 6px 16px rgba(20, 35, 58, 0.06)';

/** Tinted tiles behind room and container icons, alternating by position in the list. */
export const Tones = [
  { background: '#E2F6F5', icon: '#0E8593' },
  { background: '#ECEEFC', icon: '#5363D0' },
] as const;
