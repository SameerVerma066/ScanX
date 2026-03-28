import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

type CaptureButtonProps = {
  disabled?: boolean;
  onPress: () => void;
};

export function CaptureButton({ disabled = false, onPress }: CaptureButtonProps) {
  return (
    <View style={styles.shell}>
      <Pressable
        accessibilityLabel="Capture scan"
        accessibilityRole="button"
        disabled={disabled}
        onPress={onPress}
        style={({ pressed }) => [
          styles.outer,
          {
            transform: [{ scale: pressed ? 0.96 : 1 }],
            opacity: disabled ? 0.5 : 1,
          },
        ]}
      >
        <View style={styles.inner} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
  },
  outer: {
    width: 84,
    height: 84,
    borderRadius: 999,
    borderWidth: 3,
    borderColor: '#F4F6FA',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  inner: {
    width: 64,
    height: 64,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
});
