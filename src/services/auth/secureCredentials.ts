import * as Keychain from 'react-native-keychain';

/** Keychain service id for biometric-protected Firebase email/password (this device only). */
export const BIOMETRIC_KEYCHAIN_SERVICE = 'com.scanx.auth.biometric.firebase';

export async function saveBiometricCredentials(
  email: string,
  password: string,
): Promise<void> {
  const result = await Keychain.setGenericPassword(email, password, {
    service: BIOMETRIC_KEYCHAIN_SERVICE,
    accessControl: Keychain.ACCESS_CONTROL.BIOMETRY_ANY,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    authenticationPrompt: {
      title: 'Save for biometric sign-in',
      subtitle: 'Confirm to store credentials securely on this device',
      cancel: 'Cancel',
    },
  });
  if (result === false) {
    throw new Error('Could not save credentials for biometric sign-in.');
  }
}

export async function loadBiometricCredentials(): Promise<{
  username: string;
  password: string;
}> {
  const creds = await Keychain.getGenericPassword({
    service: BIOMETRIC_KEYCHAIN_SERVICE,
    authenticationPrompt: {
      title: 'Sign in to ScanX',
      cancel: 'Cancel',
    },
  });
  if (creds === false) {
    throw new Error('No saved credentials.');
  }
  return { username: creds.username, password: creds.password };
}

export async function hasBiometricCredentials(): Promise<boolean> {
  return Keychain.hasGenericPassword({
    service: BIOMETRIC_KEYCHAIN_SERVICE,
  });
}

export async function clearBiometricCredentials(): Promise<void> {
  await Keychain.resetGenericPassword({
    service: BIOMETRIC_KEYCHAIN_SERVICE,
  });
}
