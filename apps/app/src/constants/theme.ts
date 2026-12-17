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
    // Navy reads well on the light backgrounds above; teal does not (fails contrast on white).
    tint: Brand.navy,
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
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
