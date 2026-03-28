import ReactNativeBiometrics from 'react-native-biometrics';

const rnBiometrics = new ReactNativeBiometrics();

export async function reauthenticateWithBiometrics(
  promptMessage = 'Confirm your identity',
): Promise<void> {
  const result = await rnBiometrics.simplePrompt({ promptMessage });
  if (!result.success) {
    throw new Error('Biometric verification cancelled.');
  }
}
