import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { CameraTabScreen } from '@/screens/tabs/CameraTabScreen';
import { HistoryTabScreen } from '@/screens/tabs/HistoryTabScreen';
import { SettingsTabScreen } from '@/screens/tabs/SettingsTabScreen';
import { useAppTheme } from '@/theme';

import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

type TabIconProps = { color: string };

function ScanTabIcon({ color }: TabIconProps) {
  return (
    <Text style={[styles.tabIcon, { color }]} accessibilityLabel="Scan tab">
      ◎
    </Text>
  );
}

function HistoryTabIcon({ color }: TabIconProps) {
  return (
    <Text style={[styles.tabIcon, { color }]} accessibilityLabel="History tab">
      ☰
    </Text>
  );
}

function SettingsTabIcon({ color }: TabIconProps) {
  return (
    <Text style={[styles.tabIcon, { color }]} accessibilityLabel="Settings tab">
      ⚙
    </Text>
  );
}

export function MainTabNavigator() {
  const { colors, isDark } = useAppTheme();
  const tabBg = colors.background;
  const border = isDark ? '#1E2530' : '#D7DEE8';
  const active = colors.accent;
  const inactive = colors.muted;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: tabBg,
          borderTopColor: border,
        },
        tabBarActiveTintColor: active,
        tabBarInactiveTintColor: inactive,
      }}
    >
      <Tab.Screen
        name="Camera"
        component={CameraTabScreen}
        options={{
          tabBarLabel: 'Scan',
          tabBarIcon: ScanTabIcon,
        }}
      />
      <Tab.Screen
        name="History"
        component={HistoryTabScreen}
        options={{
          tabBarIcon: HistoryTabIcon,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsTabScreen}
        options={{
          tabBarIcon: SettingsTabIcon,
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabIcon: {
    fontSize: 20,
  },
});
