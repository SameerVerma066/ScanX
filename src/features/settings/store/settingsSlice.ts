import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type ThemeMode = 'system' | 'light' | 'dark';

type SettingsState = {
  themeMode: ThemeMode;
  hapticsEnabled: boolean;
  hydrated: boolean;
};

const initialState: SettingsState = {
  themeMode: 'system',
  hapticsEnabled: true,
  hydrated: false,
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setThemeMode(state, action: PayloadAction<ThemeMode>) {
      state.themeMode = action.payload;
    },
    setHapticsEnabled(state, action: PayloadAction<boolean>) {
      state.hapticsEnabled = action.payload;
    },
    hydrateSettings(
      state,
      action: PayloadAction<Partial<Pick<SettingsState, 'themeMode' | 'hapticsEnabled'>>>,
    ) {
      if (action.payload.themeMode) {
        state.themeMode = action.payload.themeMode;
      }
      if (typeof action.payload.hapticsEnabled === 'boolean') {
        state.hapticsEnabled = action.payload.hapticsEnabled;
      }
      state.hydrated = true;
    },
  },
});

export const { hydrateSettings, setHapticsEnabled, setThemeMode } =
  settingsSlice.actions;

export const settingsReducer = settingsSlice.reducer;
