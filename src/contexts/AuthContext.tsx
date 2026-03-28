import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  clearBiometricCredentials,
  getBiometricCapabilities,
  hasBiometricCredentials,
  loadBiometricCredentials,
  mapFirebaseAuthError,
  saveBiometricCredentials,
  type BiometricCapabilities,
} from '@/services/auth';

export type AuthUser = {
  uid: string;
  email: string;
};

export type BiometricState = BiometricCapabilities & {
  hasStoredCredentials: boolean;
};

type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthReady: boolean;
  biometric: BiometricState;
  refreshBiometricState: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  signInWithBiometrics: () => Promise<void>;
  enableBiometricLogin: (email: string, password: string) => Promise<void>;
  disableBiometricLogin: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const defaultBiometric: BiometricState = {
  available: false,
  typeLabel: '',
  hasStoredCredentials: false,
};

function validateCredentials(email: string, password: string): void {
  const trimmedEmail = email.trim();
  if (!trimmedEmail.includes('@')) {
    throw new Error('Enter a valid email address.');
  }
  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }
}

function mapUser(fbUser: FirebaseAuthTypes.User | null): AuthUser | null {
  if (fbUser == null || fbUser.email == null || fbUser.email.length === 0) {
    return null;
  }
  return { uid: fbUser.uid, email: fbUser.email };
}

function toAuthMessage(e: unknown): string {
  if (
    typeof e === 'object' &&
    e != null &&
    'code' in e &&
    typeof (e as { code: unknown }).code === 'string'
  ) {
    return mapFirebaseAuthError(e as FirebaseAuthTypes.NativeFirebaseAuthError);
  }
  return e instanceof Error ? e.message : 'Unknown error';
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [biometric, setBiometric] = useState<BiometricState>(defaultBiometric);

  const refreshBiometricState = useCallback(async () => {
    const caps = await getBiometricCapabilities();
    const hasStored = await hasBiometricCredentials();
    setBiometric({
      ...caps,
      hasStoredCredentials: hasStored,
    });
  }, []);

  useEffect(() => {
    const unsub = auth().onAuthStateChanged(fbUser => {
      setUser(mapUser(fbUser));
      setIsAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    refreshBiometricState().catch(() => {});
  }, [refreshBiometricState]);

  const signIn = useCallback(async (email: string, password: string) => {
    validateCredentials(email, password);
    setIsLoading(true);
    try {
      await auth().signInWithEmailAndPassword(
        email.trim().toLowerCase(),
        password,
      );
    } catch (e) {
      throw new Error(toAuthMessage(e));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    validateCredentials(email, password);
    setIsLoading(true);
    try {
      await auth().createUserWithEmailAndPassword(
        email.trim().toLowerCase(),
        password,
      );
    } catch (e) {
      throw new Error(toAuthMessage(e));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    setIsLoading(true);
    try {
      await auth().signOut();
      await clearBiometricCredentials();
      await refreshBiometricState();
    } catch (e) {
      throw new Error(toAuthMessage(e));
    } finally {
      setIsLoading(false);
    }
  }, [refreshBiometricState]);

  const signInWithBiometrics = useCallback(async () => {
    setIsLoading(true);
    try {
      const creds = await loadBiometricCredentials();
      await auth().signInWithEmailAndPassword(creds.username, creds.password);
    } catch (e) {
      throw new Error(toAuthMessage(e));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const enableBiometricLogin = useCallback(
    async (email: string, password: string) => {
      validateCredentials(email, password);
      await saveBiometricCredentials(email.trim().toLowerCase(), password);
      await refreshBiometricState();
    },
    [refreshBiometricState],
  );

  const disableBiometricLogin = useCallback(async () => {
    await clearBiometricCredentials();
    await refreshBiometricState();
  }, [refreshBiometricState]);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthReady,
      biometric,
      refreshBiometricState,
      signIn,
      signUp,
      signOut,
      signInWithBiometrics,
      enableBiometricLogin,
      disableBiometricLogin,
    }),
    [
      user,
      isLoading,
      isAuthReady,
      biometric,
      refreshBiometricState,
      signIn,
      signUp,
      signOut,
      signInWithBiometrics,
      enableBiometricLogin,
      disableBiometricLogin,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (ctx == null) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
