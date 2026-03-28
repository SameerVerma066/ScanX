import { Alert } from 'react-native';

import {
  getBiometricCapabilities,
  hasBiometricCredentials,
  type BiometricCapabilities,
} from '@/services/auth';

type BiometricState = BiometricCapabilities & {
  hasStoredCredentials: boolean;
};

export function promptEnableBiometric(
  enableBiometricLogin: (email: string, password: string) => Promise<void>,
  biometric: BiometricState,
  email: string,
  password: string,
): void {
  if (!biometric.available || biometric.hasStoredCredentials) {
    return;
  }
  Alert.alert(
    'Enable biometric sign-in?',
    `Use ${biometric.typeLabel} to sign in faster next time. Credentials stay on this device only.`,
    [
      { text: 'Not now', style: 'cancel' },
      {
        text: 'Enable',
        onPress: () => {
          enableBiometricLogin(email, password).catch(() => {
            Alert.alert(
              'Could not enable biometrics',
              'You can try again after the next successful sign-in.',
            );
          });
        },
      },
    ],
  );
}

/**
 * Call after a successful email/password sign-in so keychain state is fresh before prompting.
 */
export async function offerBiometricLoginAfterSignIn(
  enableBiometricLogin: (email: string, password: string) => Promise<void>,
  email: string,
  password: string,
): Promise<void> {
  const caps = await getBiometricCapabilities();
  const hasStored = await hasBiometricCredentials();
  const biometric: BiometricState = {
    ...caps,
    hasStoredCredentials: hasStored,
  };
  promptEnableBiometric(enableBiometricLogin, biometric, email, password);
}
