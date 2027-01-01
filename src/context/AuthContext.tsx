import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  getRedirectResult,
  GoogleAuthProvider,
  onIdTokenChanged,
  sendEmailVerification,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile as firebaseUpdateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import { ApiError, registerApiAuthHandlers } from '../config/api';
import { firebaseAuth, requireFirebaseAuth } from '../config/firebase';
import {
  fetchCurrentUser,
  loginAccount,
  logoutAccount,
  refreshAuthSession,
  registerAccount,
  syncFirebaseProfile,
  updateCurrentUser,
} from '../services/authApi';
import type { AuthMode, AuthUser } from '../types/auth';

export function formatFirebaseAuthError(err: unknown): string {
  if (err instanceof ApiError) {
    return err.message;
  }
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code ?? '')
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password is too weak. Use at least 8 characters with letters and numbers.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact support.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your connection and try again.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in window was closed before completing.';
    case 'auth/popup-blocked':
      return 'Popup was blocked by the browser. Redirecting instead...';
    case 'auth/cancelled-popup-request':
      return 'Another sign-in popup is already open.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using a different sign-in method.';
    case 'auth/expired-action-code':
      return 'This link has expired. Please request a new one.';
    case 'auth/invalid-action-code':
      return 'This link is invalid or has already been used.';
    default:
      return err instanceof Error && err.message
        ? err.message
        : 'Authentication failed. Please try again.';
  }
}

interface AuthContextValue {
  user: AuthUser | null;
  firebaseUser: FirebaseUser | null;
  authMode: AuthMode;
  isAuthenticated: boolean;
  isLoading: boolean;
  needsEmailVerification: boolean;
  profileSyncError: string | null;
  login: (
    email: string,
    password: string,
    rememberMe?: boolean
  ) => Promise<AuthUser | null>;
  loginLegacy: (
    email: string,
    password: string,
    rememberMe?: boolean
  ) => Promise<AuthUser>;
  loginWithGoogle: (rememberMe?: boolean) => Promise<AuthUser | null>;
  register: (payload: {
    username: string;
    displayName: string;
    email: string;
    password: string;
  }) => Promise<{ user: AuthUser | null; email: string; verificationEmailSent: boolean }>;
  registerLegacy: (payload: {
    username: string;
    displayName: string;
    email: string;
    password: string;
  }) => Promise<{ user: AuthUser; verificationEmailSent: boolean }>;
  resendFirebaseVerification: () => Promise<void>;
  retryProfileSync: (
    opts?: { username?: string; displayName?: string; forceRefreshToken?: boolean }
  ) => Promise<AuthUser | null>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<AuthUser | null>;
  updateProfile: (payload: {
    displayName?: string;
    bio?: string;
    profileImage?: string;
  }) => Promise<AuthUser>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode>('none');
  const [isLoading, setIsLoading] = useState(true);
  const [needsEmailVerification, setNeedsEmailVerification] = useState(false);
  const [profileSyncError, setProfileSyncError] = useState<string | null>(null);

  // Kept strictly in memory (never localStorage)
  const legacyAccessTokenRef = useRef<string | null>(null);
  const authModeRef = useRef<AuthMode>('none');
  const pendingSignupMetaRef = useRef<{ username?: string; displayName?: string } | null>(null);
  const legacyRefreshInFlightRef = useRef<Promise<string | null> | null>(null);
  const syncInFlightRef = useRef<Promise<AuthUser | null> | null>(null);

  const setMode = useCallback((next: AuthMode) => {
    authModeRef.current = next;
    setAuthMode(next);
  }, []);

  const performLegacySilentRefresh = useCallback(async (): Promise<string | null> => {
    if (legacyRefreshInFlightRef.current) {
      return legacyRefreshInFlightRef.current;
    }

    const promise = (async () => {
      try {
        const res = await refreshAuthSession();
        legacyAccessTokenRef.current = res.data.accessToken;
        setUser(res.data.user);
        setNeedsEmailVerification(false);
        setProfileSyncError(null);
        setMode('legacy');
        return res.data.accessToken;
      } catch {
        legacyAccessTokenRef.current = null;
        if (authModeRef.current === 'legacy') {
          setUser(null);
          setMode('none');
        }
        return null;
      } finally {
        legacyRefreshInFlightRef.current = null;
      }
    })();

    legacyRefreshInFlightRef.current = promise;
    return promise;
  }, [setMode]);

  const syncWithBackend = useCallback(
    async (
      fbUser: FirebaseUser,
      opts?: { username?: string; displayName?: string; forceRefreshToken?: boolean }
    ): Promise<AuthUser | null> => {
      if (syncInFlightRef.current) {
        return syncInFlightRef.current;
      }

      const promise = (async () => {
        try {
          const idToken = await fbUser.getIdToken(Boolean(opts?.forceRefreshToken));
          const meta = opts ?? pendingSignupMetaRef.current ?? undefined;
          const res = await syncFirebaseProfile(idToken, {
            username: meta?.username,
            displayName: meta?.displayName,
          });
          pendingSignupMetaRef.current = null;
          setUser(res.data);
          setProfileSyncError(null);
          setNeedsEmailVerification(false);
          setMode('firebase');
          return res.data;
        } catch (err) {
          const msg =
            err instanceof ApiError
              ? err.message
              : 'Unable to synchronize your GameVerseX profile right now.';
          setUser(null);
          setProfileSyncError(msg);
          return null;
        } finally {
          syncInFlightRef.current = null;
        }
      })();

      syncInFlightRef.current = promise;
      return promise;
    },
    [setMode]
  );

  // Register mode-aware token & refresh handlers for apiRequest()
  useEffect(() => {
    registerApiAuthHandlers({
      getAccessToken: async () => {
        if (authModeRef.current === 'firebase' && firebaseAuth?.currentUser) {
          return firebaseAuth.currentUser.getIdToken();
        }
        if (authModeRef.current === 'legacy') {
          return legacyAccessTokenRef.current;
        }
        return null;
      },
      refreshAccessToken: async () => {
        // Never send a Firebase ID token to the legacy JWT refresh endpoint
        if (authModeRef.current === 'firebase' && firebaseAuth?.currentUser) {
          try {
            return await firebaseAuth.currentUser.getIdToken(true);
          } catch {
            return null;
          }
        }
        if (authModeRef.current === 'legacy') {
          return performLegacySilentRefresh();
        }
        return null;
      },
    });
  }, [performLegacySilentRefresh]);

  // Single Firebase auth listener + redirect completion + legacy session hydration
  useEffect(() => {
    let active = true;

    if (!firebaseAuth) {
      void performLegacySilentRefresh().finally(() => {
        if (active) setIsLoading(false);
      });
      return () => {
        active = false;
      };
    }

    // Complete mobile Google redirect sign-in if returning from provider
    void getRedirectResult(firebaseAuth).catch(() => null);

    let initialResolved = false;
    const unsubscribe = onIdTokenChanged(firebaseAuth, async (fbUser) => {
      if (!active) return;

      if (fbUser) {
        legacyAccessTokenRef.current = null;
        setFirebaseUser(fbUser);

        if (!fbUser.emailVerified) {
          setUser(null);
          setNeedsEmailVerification(true);
          setProfileSyncError(null);
          setMode('firebase');
        } else {
          setNeedsEmailVerification(false);
          await syncWithBackend(fbUser);
        }

        if (active && !initialResolved) {
          initialResolved = true;
          setIsLoading(false);
        }
        return;
      }

      // No Firebase user signed in — clear Firebase state and check legacy cookie once on mount
      setFirebaseUser(null);
      setNeedsEmailVerification(false);
      setProfileSyncError(null);

      if (!initialResolved) {
        initialResolved = true;
        await performLegacySilentRefresh();
        if (active) {
          setIsLoading(false);
        }
      } else if (authModeRef.current === 'firebase') {
        setUser(null);
        setMode('none');
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [performLegacySilentRefresh, setMode, syncWithBackend]);

  const login = useCallback(
    async (email: string, password: string, rememberMe = true) => {
      const auth = requireFirebaseAuth();
      await setPersistence(
        auth,
        rememberMe ? browserLocalPersistence : browserSessionPersistence
      );
      legacyAccessTokenRef.current = null;
      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim().toLowerCase(),
        password
      );
      await credential.user.reload();
      setFirebaseUser(credential.user);

      if (!credential.user.emailVerified) {
        setUser(null);
        setNeedsEmailVerification(true);
        setProfileSyncError(null);
        setMode('firebase');
        return null;
      }

      return syncWithBackend(credential.user, { forceRefreshToken: true });
    },
    [setMode, syncWithBackend]
  );

  const loginLegacy = useCallback(
    async (email: string, password: string, rememberMe = true) => {
      // Ensure any active Firebase session doesn't conflict with legacy session
      if (firebaseAuth?.currentUser) {
        await signOut(firebaseAuth).catch(() => null);
      }
      const res = await loginAccount({ email, password, rememberMe });
      legacyAccessTokenRef.current = res.data.accessToken;
      setFirebaseUser(null);
      setNeedsEmailVerification(false);
      setProfileSyncError(null);
      setUser(res.data.user);
      setMode('legacy');
      return res.data.user;
    },
    [setMode]
  );

  const loginWithGoogle = useCallback(
    async (rememberMe = true) => {
      const auth = requireFirebaseAuth();
      await setPersistence(
        auth,
        rememberMe ? browserLocalPersistence : browserSessionPersistence
      );
      legacyAccessTokenRef.current = null;

      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });

      try {
        const credential = await signInWithPopup(auth, provider);
        setFirebaseUser(credential.user);
        if (!credential.user.emailVerified) {
          setUser(null);
          setNeedsEmailVerification(true);
          setProfileSyncError(null);
          setMode('firebase');
          return null;
        }
        return syncWithBackend(credential.user, { forceRefreshToken: true });
      } catch (err) {
        const code =
          typeof err === 'object' && err !== null && 'code' in err
            ? String((err as { code?: unknown }).code ?? '')
            : '';
        if (code === 'auth/popup-blocked') {
          await signInWithRedirect(auth, provider);
          return null;
        }
        throw err;
      }
    },
    [setMode, syncWithBackend]
  );

  const register = useCallback(
    async (payload: {
      username: string;
      displayName: string;
      email: string;
      password: string;
    }) => {
      const auth = requireFirebaseAuth();
      legacyAccessTokenRef.current = null;
      pendingSignupMetaRef.current = {
        username: payload.username,
        displayName: payload.displayName,
      };

      const credential = await createUserWithEmailAndPassword(
        auth,
        payload.email.trim().toLowerCase(),
        payload.password
      );

      if (payload.displayName.trim()) {
        await firebaseUpdateProfile(credential.user, {
          displayName: payload.displayName.trim(),
        }).catch(() => null);
      }

      let verificationEmailSent = false;
      try {
        await sendEmailVerification(credential.user, {
          url: `${window.location.origin}/verify-email`,
          handleCodeInApp: false,
        });
        verificationEmailSent = true;
      } catch {
        verificationEmailSent = false;
      }

      setFirebaseUser(credential.user);
      setNeedsEmailVerification(!credential.user.emailVerified);
      setUser(null);
      setMode('firebase');

      return {
        user: null,
        email: credential.user.email ?? payload.email,
        verificationEmailSent,
      };
    },
    [setMode]
  );

  const registerLegacy = useCallback(
    async (payload: {
      username: string;
      displayName: string;
      email: string;
      password: string;
    }) => {
      const res = await registerAccount(payload);
      legacyAccessTokenRef.current = res.data.accessToken;
      setUser(res.data.user);
      setMode('legacy');
      return {
        user: res.data.user,
        verificationEmailSent: Boolean(res.verificationEmailSent),
      };
    },
    [setMode]
  );

  const resendFirebaseVerification = useCallback(async () => {
    const auth = requireFirebaseAuth();
    if (!auth.currentUser) {
      throw new Error('Please sign in first to resend your verification email.');
    }
    await sendEmailVerification(auth.currentUser, {
      url: `${window.location.origin}/verify-email`,
      handleCodeInApp: false,
    });
  }, []);

  const retryProfileSync = useCallback(
    async (opts?: {
      username?: string;
      displayName?: string;
      forceRefreshToken?: boolean;
    }) => {
      if (!firebaseAuth?.currentUser) return null;
      await firebaseAuth.currentUser.reload();
      setFirebaseUser(firebaseAuth.currentUser);
      if (!firebaseAuth.currentUser.emailVerified) {
        setNeedsEmailVerification(true);
        return null;
      }
      return syncWithBackend(firebaseAuth.currentUser, opts);
    },
    [syncWithBackend]
  );

  const logout = useCallback(async () => {
    try {
      if (authModeRef.current === 'firebase' && firebaseAuth) {
        await signOut(firebaseAuth);
      } else {
        await logoutAccount();
      }
    } finally {
      legacyAccessTokenRef.current = null;
      pendingSignupMetaRef.current = null;
      setFirebaseUser(null);
      setUser(null);
      setNeedsEmailVerification(false);
      setProfileSyncError(null);
      setMode('none');
    }
  }, [setMode]);

  const refreshUser = useCallback(async () => {
    if (authModeRef.current === 'firebase' && firebaseAuth?.currentUser) {
      return retryProfileSync({ forceRefreshToken: true });
    }
    try {
      const res = await fetchCurrentUser();
      setUser(res.data);
      return res.data;
    } catch {
      return null;
    }
  }, [retryProfileSync]);

  const updateProfile = useCallback(
    async (payload: {
      displayName?: string;
      bio?: string;
      profileImage?: string;
    }) => {
      const res = await updateCurrentUser(payload);
      setUser(res.data);
      return res.data;
    },
    []
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        authMode,
        isAuthenticated: Boolean(user),
        isLoading,
        needsEmailVerification,
        profileSyncError,
        login,
        loginLegacy,
        loginWithGoogle,
        register,
        registerLegacy,
        resendFirebaseVerification,
        retryProfileSync,
        logout,
        refreshUser,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
