import { apiRequest } from '../config/api';
import type { AuthSessionData, AuthUser } from '../types/auth';

interface DataResponse<T> {
  ok: boolean;
  data: T;
  message?: string;
  verificationEmailSent?: boolean;
  created?: boolean;
  linked?: boolean;
}

export function syncFirebaseProfile(
  idToken: string,
  payload?: { username?: string; displayName?: string }
) {
  return apiRequest<DataResponse<AuthUser>>('/auth/sync', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(payload ?? {}),
    skipAuthRefresh: true,
  });
}

export function registerAccount(payload: {
  username: string;
  displayName: string;
  email: string;
  password: string;
}) {
  return apiRequest<DataResponse<AuthSessionData>>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
    skipAuthRefresh: true,
  });
}

export function loginAccount(payload: {
  email: string;
  password: string;
  rememberMe?: boolean;
}) {
  return apiRequest<DataResponse<AuthSessionData>>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
    skipAuthRefresh: true,
  });
}

export function verifyEmailToken(token: string) {
  return apiRequest<DataResponse<AuthUser>>('/auth/verify-email', {
    method: 'POST',
    body: JSON.stringify({ token }),
    skipAuthRefresh: true,
  });
}

export function resendVerificationEmail() {
  return apiRequest<{
    ok: boolean;
    delivered: boolean;
    configured: boolean;
    message: string;
  }>('/auth/resend-verification', {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

export function requestPasswordReset(email: string) {
  return apiRequest<{ ok: boolean; message: string }>(
    '/auth/forgot-password',
    {
      method: 'POST',
      body: JSON.stringify({ email }),
      skipAuthRefresh: true,
    }
  );
}

export function resetPasswordWithToken(payload: {
  token: string;
  password: string;
}) {
  return apiRequest<{ ok: boolean; message: string }>('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(payload),
    skipAuthRefresh: true,
  });
}

export function refreshAuthSession() {
  return apiRequest<DataResponse<AuthSessionData>>('/auth/refresh', {
    method: 'POST',
    skipAuthRefresh: true,
  });
}

export function logoutAccount() {
  return apiRequest<{ ok: boolean; message: string }>('/auth/logout', {
    method: 'POST',
    skipAuthRefresh: true,
  });
}

export function fetchCurrentUser() {
  return apiRequest<DataResponse<AuthUser>>('/auth/me');
}

export function updateCurrentUser(payload: {
  displayName?: string;
  bio?: string;
  profileImage?: string;
}) {
  return apiRequest<DataResponse<AuthUser>>('/auth/me', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}
