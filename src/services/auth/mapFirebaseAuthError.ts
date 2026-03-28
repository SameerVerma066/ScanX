import type { FirebaseAuthTypes } from '@react-native-firebase/auth';

export function mapFirebaseAuthError(
  err: FirebaseAuthTypes.NativeFirebaseAuthError,
): string {
  switch (err.code) {
    case 'auth/email-already-in-use':
      return 'That email is already registered. Try signing in instead.';
    case 'auth/invalid-email':
      return 'That email address looks invalid.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
      return 'Incorrect email or password.';
    case 'auth/user-disabled':
      return 'This account has been disabled.';
    case 'auth/user-not-found':
      return 'No account exists for that email.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.';
    case 'auth/network-request-failed':
      return 'Network error. Check your connection and try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Try again in a few minutes.';
    default:
      return err.message || 'Something went wrong. Please try again.';
  }
}
