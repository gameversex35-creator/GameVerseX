import { cert, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { env } from './env.js';

let adminAppInstance: App | null = null;
let adminAuthInstance: Auth | null = null;
let initializedAttempted = false;

export function getFirebaseAdminConfigStatus() {
  const missingKeys: string[] = [];
  if (!env.firebaseProjectId) missingKeys.push('FIREBASE_PROJECT_ID');
  if (!env.firebaseClientEmail) missingKeys.push('FIREBASE_CLIENT_EMAIL');
  if (!env.firebasePrivateKey) missingKeys.push('FIREBASE_PRIVATE_KEY');

  return {
    isConfigured: missingKeys.length === 0,
    missingKeys,
  };
}

/**
 * Normalizes escaped newline sequences ("\n") commonly stored in single-line .env
 * or hosting dashboard variables (e.g. Render).
 */
function normalizePrivateKey(raw: string): string {
  return raw.replace(/\\n/g, '\n').trim();
}

/**
 * Initializes Firebase Admin SDK exactly once using server-only environment variables.
 * Never logs credential values or private key material.
 */
export function initializeFirebaseAdmin(): {
  app: App | null;
  auth: Auth | null;
  configured: boolean;
} {
  if (initializedAttempted) {
    return {
      app: adminAppInstance,
      auth: adminAuthInstance,
      configured: adminAuthInstance !== null,
    };
  }
  initializedAttempted = true;

  const { isConfigured, missingKeys } = getFirebaseAdminConfigStatus();
  if (!isConfigured) {
    console.warn(
      `[Firebase Admin] Not initialized — missing server env variable(s): ${missingKeys.join(', ')}.`
    );
    return { app: null, auth: null, configured: false };
  }

  try {
    const existingApps = getApps();
    adminAppInstance =
      existingApps.length > 0
        ? existingApps[0]
        : initializeApp({
            credential: cert({
              projectId: env.firebaseProjectId,
              clientEmail: env.firebaseClientEmail,
              privateKey: normalizePrivateKey(env.firebasePrivateKey),
            }),
          });

    adminAuthInstance = getAuth(adminAppInstance);
    console.log(
      `[Firebase Admin] Initialized successfully for project "${env.firebaseProjectId}".`
    );
    return { app: adminAppInstance, auth: adminAuthInstance, configured: true };
  } catch (err) {
    // Log only non-secret error message
    console.error(
      '[Firebase Admin] Failed to initialize Firebase Admin SDK:',
      err instanceof Error ? err.message : 'Unknown initialization error'
    );
    adminAppInstance = null;
    adminAuthInstance = null;
    return { app: null, auth: null, configured: false };
  }
}

export function getFirebaseAdminAuth(): Auth | null {
  if (!initializedAttempted) {
    initializeFirebaseAdmin();
  }
  return adminAuthInstance;
}
