import { useColorScheme } from 'react-native';

import { useAppSelector } from '@/store';

import { colors } from './colors';

export function useAppTheme() {
  const systemDark = useColorScheme() === 'dark';
  const themeMode = useAppSelector(state => state.settings.themeMode);

  const isDark =
    themeMode === 'system' ? systemDark : themeMode === 'dark';

  return {
    isDark,
    colors: {
      background: isDark ? colors.backgroundDark : colors.backgroundLight,
      text: isDark ? colors.textDark : colors.textLight,
      muted: isDark ? colors.mutedDark : colors.mutedLight,
      card: isDark ? colors.cardDark : colors.cardLight,
      accent: colors.accent,
    },
  };
}
