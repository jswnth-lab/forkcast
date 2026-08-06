/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { Colors } from '@/constants/theme';

// Forkcast is light-only for v1 (see CLAUDE.md) — ignore the device's
// color scheme and always use the light palette.
export function useTheme() {
  return Colors.light;
}
