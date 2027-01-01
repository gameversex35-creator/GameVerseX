import type { CookieOptions, Request, Response } from 'express';
import { env } from '../config/env.js';
import {
  extractBearerToken,
  getAuthConfigurationStatus,
} from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';
import {
  getCurrentUserProfile,
  loginUser,
  refreshUserSession,
  registerUser,
  requestPasswordResetByEmail,
  resendVerificationForUser,
  resetPasswordWithToken,
  revokeUserSessions,
  syncFirebaseUserProfile,
  updateCurrentUserProfile,
  verifyEmailWithToken,
} from '../services/auth.service.js';

export const REFRESH_COOKIE_NAME = 'gvx_refresh_token';

function getRefreshCookieOptions(persistent = true): CookieOptions {
  const options: CookieOptions = {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/api/auth',
  };
  if (persistent) {
    options.maxAge = 7 * 24 * 60 * 60 * 1000;
  }
  return options;
}

function getClearRefreshCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/api/auth',
  };
}

/**
 * Verifies Origin/Referer or custom X-Requested-With header on cookie-authenticated
 * state-changing requests (refresh/logout) as defense-in-depth CSRF protection.
 */
function assertSafeCsrfOrigin(req: Request): void {
  const origin = req.headers.origin;
  const referer = req.headers.referer;
  const allowedOrigin = env.corsOrigin.replace(/\/+$/, '');

  if (origin) {
    if (origin.replace(/\/+$/, '') !== allowedOrigin) {
      throw new HttpError(403, 'CSRF check failed: untrusted origin.');
    }
    return;
  }

  if (referer) {
    try {
      const refOrigin = new URL(referer).origin;
      if (refOrigin !== allowedOrigin) {
        throw new HttpError(403, 'CSRF check failed: untrusted referer.');
      }
      return;
    } catch (err) {
      if (err instanceof HttpError) throw err;
      throw new HttpError(403, 'CSRF check failed: invalid referer.');
    }
  }

  if (req.headers['x-requested-with'] === 'GameVerseX') {
    return;
  }

  throw new HttpError(
    403,
    'CSRF check failed: missing trusted origin verification.'
  );
}

export async function getAuthStatus(
  req: Request,
  res: Response
): Promise<void> {
  const { authConfigured } = getAuthConfigurationStatus();
  const hasToken = Boolean(extractBearerToken(req));

  let profile = null;
  if (req.authUser?.id) {
    profile = await getCurrentUserProfile(req.authUser.id).catch(() => null);
  }

  res.json({
    ok: true,
    authConfigured,
    authenticated: Boolean(profile),
    hasBearerToken: hasToken,
    user: profile,
    message: authConfigured
      ? 'Website authentication is active.'
      : 'Server authentication is not configured.',
  });
}

export async function register(req: Request, res: Response): Promise<void> {
  const result = await registerUser({
    username: req.body?.username,
    displayName: req.body?.displayName,
    email: req.body?.email,
    password: req.body?.password,
  });

  res.cookie(
    REFRESH_COOKIE_NAME,
    result.refreshToken,
    getRefreshCookieOptions(true)
  );

  res.status(201).json({
    ok: true,
    verificationEmailSent: result.verificationEmailSent,
    data: {
      accessToken: result.accessToken,
      user: result.user,
    },
  });
}

export async function verifyEmail(req: Request, res: Response): Promise<void> {
  const user = await verifyEmailWithToken(req.body?.token);
  res.json({
    ok: true,
    message: 'Your email address has been verified.',
    data: user,
  });
}

export async function resendVerification(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.authUser?.id) {
    throw new HttpError(401, 'Authentication required.');
  }

  const result = await resendVerificationForUser(req.authUser.id);
  res.json({
    ok: true,
    delivered: result.delivered,
    configured: result.configured,
    message: result.delivered
      ? 'A new verification email has been sent to your email address.'
      : result.configured
        ? 'Could not deliver the verification email right now. Please try again later.'
        : 'Email delivery is not configured on the server yet.',
  });
}

export async function login(req: Request, res: Response): Promise<void> {
  const rememberMe = req.body?.rememberMe !== false;

  const result = await loginUser({
    email: req.body?.email,
    password: req.body?.password,
    rememberMe,
  });

  res.cookie(
    REFRESH_COOKIE_NAME,
    result.refreshToken,
    getRefreshCookieOptions(result.rememberMe)
  );

  res.json({
    ok: true,
    data: {
      accessToken: result.accessToken,
      user: result.user,
    },
  });
}

export async function forgotPassword(
  req: Request,
  res: Response
): Promise<void> {
  await requestPasswordResetByEmail(req.body?.email);
  // Generic response prevents leaking whether an email exists
  res.json({
    ok: true,
    message:
      'If an account exists for that email address, a password reset link has been sent.',
  });
}

export async function resetPassword(
  req: Request,
  res: Response
): Promise<void> {
  await resetPasswordWithToken({
    token: req.body?.token,
    password: req.body?.password,
  });

  res.clearCookie(REFRESH_COOKIE_NAME, getClearRefreshCookieOptions());

  res.json({
    ok: true,
    message:
      'Your password has been reset. Please sign in with your new password.',
  });
}

export async function refresh(req: Request, res: Response): Promise<void> {
  assertSafeCsrfOrigin(req);

  const token = req.cookies?.[REFRESH_COOKIE_NAME];
  if (typeof token !== 'string' || !token) {
    throw new HttpError(401, 'No active session cookie found.');
  }

  const result = await refreshUserSession(token);
  res.cookie(
    REFRESH_COOKIE_NAME,
    result.refreshToken,
    getRefreshCookieOptions(result.rememberMe)
  );

  res.json({
    ok: true,
    data: {
      accessToken: result.accessToken,
      user: result.user,
    },
  });
}

export async function logout(req: Request, res: Response): Promise<void> {
  assertSafeCsrfOrigin(req);

  const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
  await revokeUserSessions(
    typeof refreshToken === 'string' ? refreshToken : undefined,
    req.authUser?.id
  );

  res.clearCookie(REFRESH_COOKIE_NAME, getClearRefreshCookieOptions());

  res.json({
    ok: true,
    message: 'Signed out successfully.',
  });
}

export async function getMe(req: Request, res: Response): Promise<void> {
  if (!req.authUser?.id) {
    throw new HttpError(401, 'Authentication required.');
  }

  const user = await getCurrentUserProfile(req.authUser.id);
  res.json({ ok: true, data: user });
}

export async function syncFirebaseUser(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.firebaseIdentity?.uid) {
    throw new HttpError(401, 'A valid Firebase ID token is required.');
  }

  const result = await syncFirebaseUserProfile(req.firebaseIdentity, {
    username: req.body?.username,
    displayName: req.body?.displayName,
  });

  res.status(result.created ? 201 : 200).json({
    ok: true,
    created: result.created,
    linked: result.linked,
    data: result.user,
  });
}

export async function updateMe(req: Request, res: Response): Promise<void> {
  if (!req.authUser?.id) {
    throw new HttpError(401, 'Authentication required.');
  }

  const user = await updateCurrentUserProfile(req.authUser.id, {
    displayName: req.body?.displayName,
    bio: req.body?.bio,
    profileImage: req.body?.profileImage,
  });

  res.json({ ok: true, data: user });
}
