import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback } from 'react';
import {
  Alert,
  Pressable,
  Switch,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/contexts/AuthContext';
import { setHapticsEnabled, setThemeMode, type ThemeMode } from '@/features/settings';
import { triggerHaptic } from '@/services';
import { useAppDispatch, useAppSelector } from '@/store';
import { useAppTheme } from '@/theme';

const THEME_OPTIONS: ThemeMode[] = ['system', 'light', 'dark'];
const SWITCH_WIDTH = 282;
const KNOB_WIDTH = 90;

function themeIndex(mode: ThemeMode): number {
  if (mode === 'light') {
    return 1;
  }
  if (mode === 'dark') {
    return 2;
  }
  return 0;
}

export function SettingsTabScreen() {
  const dispatch = useAppDispatch();
  const settings = useAppSelector(state => state.settings);
  const {
    user,
    signOut,
    biometric,
    refreshBiometricState,
    disableBiometricLogin,
  } = useAuth();
  const { colors } = useAppTheme();
  const sliderX = useSharedValue(themeIndex(settings.themeMode) * 96);

  const bg = colors.background;
  const fg = colors.text;
  const muted = colors.muted;
  const card = colors.card;
  const danger = '#F87171';
  const accent = colors.accent;

  React.useEffect(() => {
    sliderX.value = withTiming(themeIndex(settings.themeMode) * 96, {
      duration: 260,
      easing: Easing.out(Easing.cubic),
    });
  }, [settings.themeMode, sliderX]);

  const sliderStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: sliderX.value }],
    };
  });
  const inactiveSegmentLabelStyle = React.useMemo(() => ({ color: fg }), [fg]);

  useFocusEffect(
    useCallback(() => {
      refreshBiometricState().catch(() => {});
    }, [refreshBiometricState]),
  );

  async function onSignOut() {
    try {
      await signOut();
    } catch (e) {
      Alert.alert(
        'Sign out failed',
        e instanceof Error ? e.message : 'Unknown error',
      );
    }
  }

  async function onDisableBiometric() {
    Alert.alert(
      'Turn off biometric sign-in?',
      'You will sign in with email and password until you enable it again after signing in.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Turn off',
          style: 'destructive',
          onPress: () => {
            disableBiometricLogin().catch(() => {
              Alert.alert('Could not update', 'Try again.');
            });
          },
        },
      ],
    );
  }

  const showBiometricCard =
    biometric.available && biometric.hasStoredCredentials;

  const onSelectTheme = (mode: ThemeMode) => {
    dispatch(setThemeMode(mode));
    triggerHaptic('light', settings.hapticsEnabled);
  };

  const onToggleHaptics = (enabled: boolean) => {
    dispatch(setHapticsEnabled(enabled));
    triggerHaptic(enabled ? 'success' : 'warning', true);
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: bg }]}
      edges={['bottom']}
    >
      <View style={styles.body}>
        <Text style={[styles.title, { color: fg }]}>Settings</Text>

        <View style={[styles.card, { backgroundColor: card }]}> 
          <Text style={[styles.label, { color: muted }]}>Theme</Text>
          <View style={[styles.segment, { borderColor: muted }]}> 
            <Animated.View
              pointerEvents="none"
              style={[styles.segmentKnob, sliderStyle]}
            />
            {THEME_OPTIONS.map(option => (
              <Pressable
                key={option}
                accessibilityRole="button"
                onPress={() => onSelectTheme(option)}
                style={styles.segmentItem}
              >
                <Text
                  style={[
                    styles.segmentLabel,
                    settings.themeMode === option
                      ? styles.segmentLabelActive
                      : inactiveSegmentLabelStyle,
                  ]}
                >
                  {option}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: card }]}> 
          <View style={styles.hapticsRow}>
            <View style={styles.hapticsInfo}>
              <Text style={[styles.label, { color: muted }]}>Haptics</Text>
              <Text style={[styles.bodyText, { color: fg }]}> 
                Enable tactile feedback for scan, analysis, and actions.
              </Text>
            </View>
            <Switch
              value={settings.hapticsEnabled}
              onValueChange={onToggleHaptics}
              trackColor={{ false: '#6B7280', true: accent }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: card }]}>
          <Text style={[styles.label, { color: muted }]}>Signed in as</Text>
          <Text style={[styles.email, { color: fg }]}>
            {user?.email ?? '—'}
          </Text>
        </View>

        {showBiometricCard ? (
          <View style={[styles.card, { backgroundColor: card }]}>
            <Text style={[styles.label, { color: muted }]}>
              Biometric sign-in
            </Text>
            <Text style={[styles.bodyText, { color: fg }]}>
              {biometric.typeLabel} is enabled for quick sign-in on this device.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={onDisableBiometric}
              style={({ pressed }) => [
                styles.linkBtn,
                { opacity: pressed ? 0.8 : 1 },
              ]}
            >
              <Text style={[styles.linkText, { color: accent }]}>
                Turn off biometric sign-in
              </Text>
            </Pressable>
          </View>
        ) : null}

        <Pressable
          accessibilityRole="button"
          onPress={onSignOut}
          style={({ pressed }) => [
            styles.signOut,
            { borderColor: danger, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <Text style={[styles.signOutText, { color: danger }]}>Sign out</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  body: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  sub: {
    marginTop: 8,
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 24,
  },
  card: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  segment: {
    width: SWITCH_WIDTH,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  segmentKnob: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: KNOB_WIDTH,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#5EEAD4',
  },
  segmentItem: {
    width: 94,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentLabel: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  segmentLabelActive: {
    color: '#0B0D12',
  },
  hapticsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  hapticsInfo: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  email: {
    fontSize: 16,
    fontWeight: '600',
  },
  bodyText: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 12,
  },
  linkBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  linkText: {
    fontSize: 16,
    fontWeight: '700',
  },
  signOut: {
    alignSelf: 'flex-start',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 18,
  },
  signOutText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
