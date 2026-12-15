import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

function hasRealValue(val) {
  return Boolean(
    val &&
      !val.startsWith('your_') &&
      !val.startsWith('your-') &&
      val !== 'undefined'
  );
}

export const isFirebaseConfigured =
  hasRealValue(firebaseConfig.apiKey) &&
  hasRealValue(firebaseConfig.authDomain) &&
  hasRealValue(firebaseConfig.projectId) &&
  hasRealValue(firebaseConfig.appId);

let app = null;
let auth = null;
let db = null;
let googleProvider = null;

if (isFirebaseConfigured) {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });
}

export { app, auth, db, googleProvider };

const AUTH_ERROR_MAP = {
  'auth/invalid-credential': 'Incorrect email or password. Please check your credentials and try again.',
  'auth/user-not-found': 'No student account found with that email address.',
  'auth/wrong-password': 'Incorrect password. Please try again or reset your password.',
  'auth/email-already-in-use': 'An account with this email already exists. Try signing in instead.',
  'auth/invalid-email': 'Enter a valid student email address.',
  'auth/weak-password': 'Password must be at least 8 characters long.',
  'auth/too-many-requests': 'Too many attempts. Please wait a few minutes before trying again.',
  'auth/popup-closed-by-user': 'Google sign-in was cancelled before completing.',
  'auth/popup-blocked': 'Your browser blocked the Google sign-in popup. Allow popups for this site and try again.',
  'auth/unauthorized-domain': 'This domain is not yet authorized for Google sign-in in Firebase Authentication.',
  'auth/requires-recent-login': 'For your security, please re-enter your current credentials to complete this action.',
  'auth/network-request-failed': 'Network error while contacting authentication services. Check your connection.',
};

export function mapAuthError(error) {
  if (!error) return 'An authentication error occurred. Please try again.';
  if (error.code && AUTH_ERROR_MAP[error.code]) {
    return AUTH_ERROR_MAP[error.code];
  }
  if (error.message && !error.message.includes('Firebase:')) {
    return error.message;
  }
  return 'Unable to complete authentication request right now. Please try again.';
}
