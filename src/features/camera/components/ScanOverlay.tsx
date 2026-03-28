import React from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

const SCREEN_WIDTH = Dimensions.get('window').width;
const FRAME_WIDTH = Math.min(SCREEN_WIDTH - 40, 340);
const FRAME_HEIGHT = Math.round(FRAME_WIDTH * 1.25);

export function ScanOverlay() {
  const laserY = useSharedValue(6);

  React.useEffect(() => {
    laserY.value = withRepeat(
      withTiming(FRAME_HEIGHT - 10, {
        duration: 1800,
        easing: Easing.inOut(Easing.quad),
      }),
      -1,
      true,
    );

    return () => {
      cancelAnimation(laserY);
    };
  }, [laserY]);

  const laserStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: laserY.value }],
    };
  });

  return (
    <View pointerEvents="none" style={styles.overlayRoot}>
      <View style={styles.shadeTop} />

      <View style={styles.centerRow}>
        <View style={styles.shadeSide} />

        <View style={styles.scanFrame}>
          <View style={[styles.corner, styles.cornerTopLeft]} />
          <View style={[styles.corner, styles.cornerTopRight]} />
          <View style={[styles.corner, styles.cornerBottomLeft]} />
          <View style={[styles.corner, styles.cornerBottomRight]} />

          <Animated.View style={[styles.laser, laserStyle]} />
        </View>

        <View style={styles.shadeSide} />
      </View>

      <View style={styles.shadeBottom}>
        <Text style={styles.hint}>Align object inside frame and tap capture</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlayRoot: {
    ...StyleSheet.absoluteFillObject,
  },
  shadeTop: {
    flex: 1,
    backgroundColor: 'rgba(4, 8, 14, 0.52)',
  },
  centerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  shadeSide: {
    flex: 1,
    height: FRAME_HEIGHT,
    backgroundColor: 'rgba(4, 8, 14, 0.52)',
  },
  scanFrame: {
    width: FRAME_WIDTH,
    height: FRAME_HEIGHT,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.24)',
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  corner: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderColor: '#5EEAD4',
  },
  cornerTopLeft: {
    top: 10,
    left: 10,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopLeftRadius: 8,
  },
  cornerTopRight: {
    top: 10,
    right: 10,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderTopRightRadius: 8,
  },
  cornerBottomLeft: {
    bottom: 10,
    left: 10,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomLeftRadius: 8,
  },
  cornerBottomRight: {
    bottom: 10,
    right: 10,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomRightRadius: 8,
  },
  laser: {
    position: 'absolute',
    left: 16,
    right: 16,
    height: 2,
    borderRadius: 999,
    backgroundColor: '#5EEAD4',
    shadowColor: '#5EEAD4',
    shadowOpacity: 0.7,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
    elevation: 3,
  },
  shadeBottom: {
    flex: 1,
    backgroundColor: 'rgba(4, 8, 14, 0.52)',
    alignItems: 'center',
    paddingTop: 18,
    paddingHorizontal: 20,
  },
  hint: {
    color: 'rgba(255,255,255,0.94)',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
});
