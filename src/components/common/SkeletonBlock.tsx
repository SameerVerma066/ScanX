import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

type Props = {
  style?: ViewStyle | ViewStyle[];
};

export function SkeletonBlock({ style }: Props) {
  return <View style={[styles.base, style]} />;
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: 'rgba(148, 163, 184, 0.22)',
    borderRadius: 8,
  },
});
