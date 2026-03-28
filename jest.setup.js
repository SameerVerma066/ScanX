/* eslint-env jest */
import 'react-native-gesture-handler/jestSetup';

const mockLastAuthCallback = { current: null };

jest.mock('@react-native-firebase/app', () => ({
  __esModule: true,
  default: () => ({}),
}));

jest.mock('@react-native-firebase/auth', () => ({
  __esModule: true,
  default: () => ({
    onAuthStateChanged: jest.fn(fn => {
      mockLastAuthCallback.current = fn;
      fn(null);
      return jest.fn();
    }),
    signInWithEmailAndPassword: jest.fn(async (email, password) => {
      const user = { uid: 'test-uid', email };
      if (mockLastAuthCallback.current) {
        mockLastAuthCallback.current(user);
      }
      return { user };
    }),
    createUserWithEmailAndPassword: jest.fn(async (email, password) => {
      const user = { uid: 'test-uid', email };
      if (mockLastAuthCallback.current) {
        mockLastAuthCallback.current(user);
      }
      return { user };
    }),
    signOut: jest.fn(async () => {
      if (mockLastAuthCallback.current) {
        mockLastAuthCallback.current(null);
      }
    }),
  }),
}));

jest.mock('react-native-keychain', () => ({
  setGenericPassword: jest.fn(() => Promise.resolve(true)),
  getGenericPassword: jest.fn(() => Promise.resolve(false)),
  hasGenericPassword: jest.fn(() => Promise.resolve(false)),
  resetGenericPassword: jest.fn(() => Promise.resolve(true)),
  ACCESS_CONTROL: { BIOMETRY_ANY: 'BiometryAny' },
  ACCESSIBLE: { WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'WhenUnlockedThisDeviceOnly' },
}));

jest.mock('react-native-biometrics', () => ({
  __esModule: true,
  default: class ReactNativeBiometrics {
    isSensorAvailable() {
      return Promise.resolve({ available: false, biometryType: null });
    }
  },
  BiometryTypes: {
    FaceID: 'FaceID',
    TouchID: 'TouchID',
    Biometrics: 'Biometrics',
  },
}));
