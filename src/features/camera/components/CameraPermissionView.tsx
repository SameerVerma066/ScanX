import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type CameraPermissionViewProps = {
  title: string;
  description: string;
  ctaLabel: string;
  onPress: () => void;
  isBusy?: boolean;
};

export function CameraPermissionView({
  title,
  description,
  ctaLabel,
  onPress,
  isBusy = false,
}: CameraPermissionViewProps) {
  return (
    <View style={styles.root}>
      <View style={styles.card}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>

        <Pressable
          accessibilityRole="button"
          disabled={isBusy}
          onPress={onPress}
          style={({ pressed }) => [
            styles.button,
            { opacity: pressed || isBusy ? 0.85 : 1 },
          ]}
        >
          <Text style={styles.buttonText}>
            {isBusy ? 'Please wait...' : ctaLabel}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    backgroundColor: '#0B0D12',
  },
  card: {
    width: '100%',
    borderRadius: 16,
    padding: 20,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  title: {
    color: '#F4F6FA',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 10,
  },
  description: {
    color: 'rgba(244,246,250,0.85)',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 20,
  },
  button: {
    borderRadius: 12,
    backgroundColor: '#5EEAD4',
    paddingHorizontal: 16,
    paddingVertical: 13,
    alignSelf: 'flex-start',
  },
  buttonText: {
    color: '#0B0D12',
    fontSize: 16,
    fontWeight: '700',
  },
});
