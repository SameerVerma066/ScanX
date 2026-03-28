import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/contexts/AuthContext';
import { offerBiometricLoginAfterSignIn } from '@/features/auth/utils/promptEnableBiometric';
import type { AuthStackParamList } from '@/navigation/types';
import { colors } from '@/theme/colors';

type Nav = NativeStackNavigationProp<AuthStackParamList, 'SignUp'>;

export function SignUpScreen() {
  const navigation = useNavigation<Nav>();
  const { signUp, isLoading, enableBiometricLogin } = useAuth();
  const isDark = useColorScheme() === 'dark';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const bg = isDark ? colors.backgroundDark : colors.backgroundLight;
  const fg = isDark ? colors.textDark : colors.textLight;
  const muted = isDark ? colors.mutedDark : colors.mutedLight;
  const inputBg = isDark ? colors.inputDark : colors.inputLight;
  const accent = colors.accent;

  async function onSubmit() {
    const trimmedEmail = email.trim();
    try {
      await signUp(trimmedEmail, password);
      await offerBiometricLoginAfterSignIn(
        enableBiometricLogin,
        trimmedEmail,
        password,
      );
    } catch (e) {
      Alert.alert(
        'Sign up failed',
        e instanceof Error ? e.message : 'Unknown error',
      );
    }
  }

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: bg }]}
      edges={['top', 'bottom']}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.inner}>
          <Text style={[styles.title, { color: fg }]}>Create account</Text>
          <Text style={[styles.subtitle, { color: muted }]}>
            Create a Firebase account to save scans and sync when you add cloud
            backup.
          </Text>

          <Text style={[styles.label, { color: muted }]}>Email</Text>
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            placeholder="you@example.com"
            placeholderTextColor={muted}
            style={[
              styles.input,
              { backgroundColor: inputBg, color: fg, borderColor: muted },
            ]}
            value={email}
            onChangeText={setEmail}
            textContentType="username"
            autoComplete="email"
          />

          <Text style={[styles.label, { color: muted }]}>Password</Text>
          <TextInput
            placeholder="At least 6 characters"
            placeholderTextColor={muted}
            secureTextEntry
            style={[
              styles.input,
              { backgroundColor: inputBg, color: fg, borderColor: muted },
            ]}
            value={password}
            onChangeText={setPassword}
            textContentType="newPassword"
            autoComplete="password-new"
          />

          <Pressable
            accessibilityRole="button"
            disabled={isLoading}
            style={({ pressed }) => [
              styles.primaryBtn,
              {
                backgroundColor: accent,
                opacity: pressed || isLoading ? 0.85 : 1,
              },
            ]}
            onPress={onSubmit}
          >
            {isLoading ? (
              <ActivityIndicator color="#0B0D12" />
            ) : (
              <Text style={styles.primaryBtnText}>Create account</Text>
            )}
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate('Login')}
            style={styles.secondaryPress}
          >
            <Text style={[styles.secondaryText, { color: accent }]}>
              Already have an account? Sign in
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  inner: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: 8,
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 28,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 14 : 10,
    fontSize: 16,
    marginBottom: 16,
  },
  primaryBtn: {
    marginTop: 8,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#0B0D12',
    fontSize: 17,
    fontWeight: '700',
  },
  secondaryPress: {
    marginTop: 20,
    alignItems: 'center',
    padding: 8,
  },
  secondaryText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
