import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import { ResultsScreen } from '@/features/results/screens/ResultsScreen';
import { useAppTheme } from '@/theme';

import { MainTabNavigator } from './MainTabNavigator';
import type { MainStackParamList } from './types';

const Stack = createNativeStackNavigator<MainStackParamList>();

export function MainNavigator() {
  const { colors } = useAppTheme();
  const bg = colors.background;
  const fg = colors.text;

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: bg },
        headerTintColor: fg,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: bg },
      }}
    >
      <Stack.Screen
        name="MainTabs"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Results"
        component={ResultsScreen}
        options={({ route }) => ({
          title: route.params.title ?? 'Scan result',
          headerBackTitle: 'Back',
        })}
      />
    </Stack.Navigator>
  );
}
