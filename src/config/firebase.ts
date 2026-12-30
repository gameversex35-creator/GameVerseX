import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';

const REQUIRED_FIREBASE_ENV_KEYS = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_APP_ID',
] as const;

export function getFirebaseClientConfigStatus() {
  const missingKeys = REQUIRED_FIREBASE_ENV_KEYS.filter(
    (key) => !String(import.meta.env[key] ?? '').trim()
  );
  return {
    isConfigured: missingKeys.length === 0,
    missingKeys,
  };
}

const firebaseConfig = {
  apiKey: String(import.meta.env.VITE_FIREBASE_API_KEY ?? '').trim(),
  authDomain: String(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? '').trim(),
  projectId: String(import.meta.env.VITE_FIREBASE_PROJECT_ID ?? '').trim(),
  storageBucket: String(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? '').trim(),
  messagingSenderId: String(
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? ''
  ).trim(),
  appId: String(import.meta.env.VITE_FIREBASE_APP_ID ?? '').trim(),
};

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;

function initFirebaseClient(): { app: FirebaseApp | null; auth: Auth | null } {
  const { isConfigured, missingKeys } = getFirebaseClientConfigStatus();
  if (!isConfigured) {
    if (import.meta.env.DEV) {
      console.warn(
        `[Firebase Client] Not initialized — missing Vite env variable(s): ${missingKeys.join(', ')}.`
      );
    }
    return { app: null, auth: null };
  }

  // Avoid duplicate initialization during Vite HMR reloads
  const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  const auth = getAuth(app);
  return { app, auth };
}

const initialized = initFirebaseClient();
appInstance = initialized.app;
authInstance = initialized.auth;

export const firebaseApp: FirebaseApp | null = appInstance;
export const firebaseAuth: Auth | null = authInstance;

export function requireFirebaseAuth(): Auth {
  if (!firebaseAuth) {
    const { missingKeys } = getFirebaseClientConfigStatus();
    throw new Error(
      `Firebase Authentication is not configured. Missing: ${missingKeys.join(', ')}.`
    );
  }
  return firebaseAuth;
}
