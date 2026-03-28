import ReactNativeBiometrics, { BiometryTypes } from 'react-native-biometrics';

const rnBiometrics = new ReactNativeBiometrics();

export type BiometricCapabilities = {
  available: boolean;
  typeLabel: string;
};

export async function getBiometricCapabilities(): Promise<BiometricCapabilities> {
  const { available, biometryType } = await rnBiometrics.isSensorAvailable();
  if (!available || biometryType == null) {
    return { available: false, typeLabel: '' };
  }
  let typeLabel = 'Biometrics';
  if (biometryType === BiometryTypes.FaceID) {
    typeLabel = 'Face ID';
  } else if (biometryType === BiometryTypes.TouchID) {
    typeLabel = 'Touch ID';
  } else if (biometryType === BiometryTypes.Biometrics) {
    typeLabel = 'Fingerprint';
  }
  return { available: true, typeLabel };
}
