export { getBiometricCapabilities } from './biometricCapabilities';
export type { BiometricCapabilities } from './biometricCapabilities';
export { mapFirebaseAuthError } from './mapFirebaseAuthError';
export { reauthenticateWithBiometrics } from './reauthenticateWithBiometrics';
export {
  BIOMETRIC_KEYCHAIN_SERVICE,
  clearBiometricCredentials,
  hasBiometricCredentials,
  loadBiometricCredentials,
  saveBiometricCredentials,
} from './secureCredentials';
