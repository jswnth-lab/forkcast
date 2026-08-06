/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

// Forkcast color palette — see CLAUDE.md. The app is light-only for v1
// (no dark mode), so Colors.dark just mirrors Colors.light for now.
export const Palette = {
  cloud: '#F6F6F6',
  frost: '#D9E7F5',
  sky: '#5FA8E0',
  mint: '#B9F0DA',
  amber: '#FFD9B3',
  coral: '#FF6B6B',
  ink: '#2C2F36',
  muted: '#8A8F98',
} as const;

const light = {
  text: Palette.ink,
  background: Palette.cloud,
  backgroundElement: Palette.frost,
  backgroundSelected: '#C7DCF0',
  textSecondary: Palette.muted,
};

export const Colors = {
  light,
  dark: light,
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

export const BottomTabInset = Platform.select({ ios: 50, android: 80, web: 70, default: 70 });
export const MaxContentWidth = 800;
