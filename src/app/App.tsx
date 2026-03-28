/**
 * ScanX — root application component.
 * @format
 */

import { NavigationContainer } from '@react-navigation/native';
import React from 'react';
import {
  DarkTheme,
  DefaultTheme,
} from '@react-navigation/native';
import { StatusBar } from 'react-native';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppErrorBoundary } from '@/components/common/AppErrorBoundary';
import { AuthProvider } from '@/contexts/AuthContext';
import {
  hydrateSettings,
  loadPersistedSettings,
  persistSettings,
} from '@/features/settings';
import { linking, RootNavigator } from '@/navigation';
import { store, useAppDispatch, useAppSelector } from '@/store';
import { useAppTheme } from '@/theme';

function AppShell() {
  const dispatch = useAppDispatch();
  const { isDark } = useAppTheme();
  const settings = useAppSelector(state => state.settings);

  React.useEffect(() => {
    loadPersistedSettings()
      .then(saved => {
        dispatch(hydrateSettings(saved));
      })
      .catch(() => {
        dispatch(hydrateSettings({}));
      });
  }, [dispatch]);

  React.useEffect(() => {
    if (!settings.hydrated) {
      return;
    }

    persistSettings({
      themeMode: settings.themeMode,
      hapticsEnabled: settings.hapticsEnabled,
    }).catch(() => {});
  }, [settings.hapticsEnabled, settings.hydrated, settings.themeMode]);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <AuthProvider>
        <NavigationContainer linking={linking} theme={isDark ? DarkTheme : DefaultTheme}>
          <RootNavigator />
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

function App() {
  return (
    <Provider store={store}>
      <AppErrorBoundary>
        <AppShell />
      </AppErrorBoundary>
    </Provider>
  );
}

export default App;
