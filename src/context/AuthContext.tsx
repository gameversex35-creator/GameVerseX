import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { registerApiAuthHandlers } from '../config/api';
import {
  fetchCurrentUser,
  loginAccount,
  logoutAccount,
  refreshAuthSession,
  registerAccount,
  updateCurrentUser,
} from '../services/authApi';
import type { AuthUser } from '../types/auth';

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (
    email: string,
    password: string,
    rememberMe?: boolean
  ) => Promise<AuthUser>;
  register: (payload: {
    username: string;
    displayName: string;
    email: string;
    password: string;
  }) => Promise<{ user: AuthUser; verificationEmailSent: boolean }>;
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
  const [isLoading, setIsLoading] = useState(true);

  // Short-lived access token kept strictly in memory (never localStorage)
  const accessTokenRef = useRef<string | null>(null);
  const refreshInFlightRef = useRef<Promise<string | null> | null>(null);

  const performSilentRefresh = useCallback(async (): Promise<string | null> => {
    if (refreshInFlightRef.current) {
      return refreshInFlightRef.current;
    }

    const promise = (async () => {
      try {
        const res = await refreshAuthSession();
        accessTokenRef.current = res.data.accessToken;
        setUser(res.data.user);
        return res.data.accessToken;
      } catch {
        accessTokenRef.current = null;
        setUser(null);
        return null;
      } finally {
        refreshInFlightRef.current = null;
      }
    })();

    refreshInFlightRef.current = promise;
    return promise;
  }, []);

  useEffect(() => {
    registerApiAuthHandlers({
      getAccessToken: () => accessTokenRef.current,
      refreshAccessToken: performSilentRefresh,
    });

    let active = true;
    const hydrate = async () => {
      await performSilentRefresh();
      if (active) {
        setIsLoading(false);
      }
    };

    void hydrate();

    return () => {
      active = false;
    };
  }, [performSilentRefresh]);

  const login = useCallback(
    async (email: string, password: string, rememberMe = true) => {
      const res = await loginAccount({ email, password, rememberMe });
      accessTokenRef.current = res.data.accessToken;
      setUser(res.data.user);
      return res.data.user;
    },
    []
  );

  const register = useCallback(
    async (payload: {
      username: string;
      displayName: string;
      email: string;
      password: string;
    }) => {
      const res = await registerAccount(payload);
      accessTokenRef.current = res.data.accessToken;
      setUser(res.data.user);
      return {
        user: res.data.user,
        verificationEmailSent: Boolean(res.verificationEmailSent),
      };
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await logoutAccount();
    } finally {
      accessTokenRef.current = null;
      setUser(null);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetchCurrentUser();
      setUser(res.data);
      return res.data;
    } catch {
      return null;
    }
  }, []);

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
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        register,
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
