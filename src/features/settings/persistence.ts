import AsyncStorage from '@react-native-async-storage/async-storage';

import type { ThemeMode } from './store';

const SETTINGS_STORAGE_KEY = 'scanx.settings.v1';

type PersistedSettings = {
  themeMode?: ThemeMode;
  hapticsEnabled?: boolean;
};

export async function loadPersistedSettings(): Promise<PersistedSettings> {
  const raw = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
  if (!raw) {
    return {};
  }

  try {
    const parsed = JSON.parse(raw) as PersistedSettings;
    return {
      themeMode:
        parsed.themeMode === 'light' ||
        parsed.themeMode === 'dark' ||
        parsed.themeMode === 'system'
          ? parsed.themeMode
          : undefined,
      hapticsEnabled:
        typeof parsed.hapticsEnabled === 'boolean'
          ? parsed.hapticsEnabled
          : undefined,
    };
  } catch {
    return {};
  }
}

export async function persistSettings(payload: PersistedSettings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(payload));
}
