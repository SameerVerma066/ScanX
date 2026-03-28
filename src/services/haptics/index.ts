import ReactNativeHapticFeedback from 'react-native-haptic-feedback';

type HapticType =
  | 'light'
  | 'medium'
  | 'heavy'
  | 'success'
  | 'warning'
  | 'error';

const map: Record<HapticType, string> = {
  light: 'impactLight',
  medium: 'impactMedium',
  heavy: 'impactHeavy',
  success: 'notificationSuccess',
  warning: 'notificationWarning',
  error: 'notificationError',
};

export function triggerHaptic(type: HapticType, enabled: boolean): void {
  if (!enabled) {
    return;
  }
  ReactNativeHapticFeedback.trigger(map[type], {
    enableVibrateFallback: true,
    ignoreAndroidSystemSettings: false,
  });
}
