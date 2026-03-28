import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors } from '@/theme/colors';

type State = {
  hasError: boolean;
};

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  state: State = {
    hasError: false,
  };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.error('AppErrorBoundary caught error', error);
  }

  private handleReset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.root}>
          <View style={styles.card}>
            <Text style={styles.title}>Something went wrong</Text>
            <Text style={styles.body}>
              The app hit an unexpected error. You can try recovering without restarting.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={this.handleReset}
              style={({ pressed }) => [styles.button, { opacity: pressed ? 0.9 : 1 }]}
            >
              <Text style={styles.buttonText}>Try again</Text>
            </Pressable>
          </View>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    backgroundColor: colors.backgroundDark,
  },
  card: {
    borderRadius: 16,
    padding: 20,
    backgroundColor: colors.cardDark,
  },
  title: {
    color: colors.textDark,
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 10,
  },
  body: {
    color: colors.mutedDark,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 16,
  },
  button: {
    alignSelf: 'flex-start',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: colors.accent,
  },
  buttonText: {
    color: colors.backgroundDark,
    fontSize: 15,
    fontWeight: '700',
  },
});
