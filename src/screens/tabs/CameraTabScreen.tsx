import type { CompositeNavigationProp } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useIsFocused } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import {
  ActivityIndicator,
  AppState,
  AppStateStatus,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera, useCameraDevice, useCameraPermission } from 'react-native-vision-camera';

import {
  CameraPermissionView,
  CaptureButton,
  ScanOverlay,
} from '@/features/camera';
import type { MainStackParamList, MainTabParamList } from '@/navigation/types';
import { triggerHaptic } from '@/services';
import { useAppSelector } from '@/store';

type CameraNav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Camera'>,
  NativeStackNavigationProp<MainStackParamList>
>;

export function CameraTabScreen() {
  const navigation = useNavigation<CameraNav>();
  const hapticsEnabled = useAppSelector(state => state.settings.hapticsEnabled);
  const isFocused = useIsFocused();
  const cameraRef = React.useRef<Camera>(null);
  const device = useCameraDevice('back');
  const { hasPermission, requestPermission } = useCameraPermission();

  const [isCameraInitialized, setIsCameraInitialized] = React.useState(false);
  const [isCapturing, setIsCapturing] = React.useState(false);
  const [isRequestingPermission, setIsRequestingPermission] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [appState, setAppState] = React.useState<AppStateStatus>(
    AppState.currentState,
  );

  React.useEffect(() => {
    const sub = AppState.addEventListener('change', nextState => {
      setAppState(nextState);
    });

    return () => {
      sub.remove();
    };
  }, []);

  const isActive = isFocused && appState === 'active';

  const handleRequestPermission = React.useCallback(async () => {
    try {
      setIsRequestingPermission(true);
      setErrorMessage(null);
      await requestPermission();
    } catch {
      setErrorMessage('Unable to request camera permission. Please try again.');
    } finally {
      setIsRequestingPermission(false);
    }
  }, [requestPermission]);

  const handleCapture = React.useCallback(async () => {
    if (!cameraRef.current || !isCameraInitialized || isCapturing) {
      return;
    }

    try {
      setErrorMessage(null);
      setIsCapturing(true);

      const photo = await cameraRef.current.takePhoto({
        enableAutoRedEyeReduction: true,
        enableShutterSound: true,
        flash: 'off',
        qualityPrioritization: 'quality',
      });

      const imageUri =
        Platform.OS === 'android' && !photo.path.startsWith('file://')
          ? `file://${photo.path}`
          : photo.path;

      navigation.navigate('Results', {
        scanId: `scan-${Date.now()}`,
        title: 'Captured scan',
        imageUri,
      });
      triggerHaptic('success', hapticsEnabled);
    } catch {
      setErrorMessage('Photo capture failed. Please retry.');
      triggerHaptic('error', hapticsEnabled);
    } finally {
      setIsCapturing(false);
    }
  }, [hapticsEnabled, isCameraInitialized, isCapturing, navigation]);

  if (!hasPermission) {
    return (
      <CameraPermissionView
        title="Camera access required"
        description="ScanX needs camera access to scan receipts, text, and real-world objects."
        ctaLabel="Enable camera"
        onPress={handleRequestPermission}
        isBusy={isRequestingPermission}
      />
    );
  }

  if (device == null) {
    return (
      <SafeAreaView style={styles.fallbackSafe}>
        <View style={styles.fallbackBody}>
          <Text style={styles.fallbackTitle}>No camera available</Text>
          <Text style={styles.fallbackSub}>
            This device does not expose a usable camera module.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.body}>
        <Camera
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          device={device}
          isActive={isActive}
          photo
          onInitialized={() => setIsCameraInitialized(true)}
        />

        <ScanOverlay />

        {isCapturing ? (
          <View style={styles.captureBusy}>
            <ActivityIndicator size="small" color="#5EEAD4" />
            <Text style={styles.captureBusyText}>Capturing...</Text>
          </View>
        ) : null}

        {errorMessage ? (
          <View style={styles.errorPill}>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}

        <CaptureButton
          disabled={!isCameraInitialized || isCapturing}
          onPress={handleCapture}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#000000',
  },
  body: {
    flex: 1,
  },
  fallbackSafe: {
    flex: 1,
    backgroundColor: '#0B0D12',
  },
  fallbackBody: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  fallbackTitle: {
    color: '#F4F6FA',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  fallbackSub: {
    color: 'rgba(244,246,250,0.85)',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  captureBusy: {
    position: 'absolute',
    bottom: 138,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    backgroundColor: 'rgba(4,8,14,0.72)',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  captureBusyText: {
    marginLeft: 8,
    color: '#F4F6FA',
    fontSize: 13,
    fontWeight: '500',
  },
  errorPill: {
    position: 'absolute',
    top: 18,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(230, 65, 65, 0.82)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  errorText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '600',
  },
});
