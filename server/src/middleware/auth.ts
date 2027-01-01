import type { Request, Response, NextFunction } from 'express';
import { getFirebaseAdminAuth } from '../config/firebaseAdmin.js';
import { HttpError } from './errorHandler.js';

export interface AuthenticatedUser {
  id: string;
  username?: string;
  role?: string;
  firebaseUid?: string;
  email?: string;
  emailVerified?: boolean;
}

export interface VerifiedFirebaseIdentity {
  uid: string;
  email?: string;
  emailVerified: boolean;
  name?: string;
  picture?: string;
}

export type AuthTokenVerifier = (
  token: string
) => Promise<AuthenticatedUser | null>;

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthenticatedUser;
      firebaseIdentity?: VerifiedFirebaseIdentity;
    }
  }
}

let activeTokenVerifier: AuthTokenVerifier | null = null;

/**
 * Integration point for the real authentication token verifier (JWT/session).
 * Never register a mock or insecure verifier in production.
 */
export function registerAuthTokenVerifier(verifier: AuthTokenVerifier): void {
  activeTokenVerifier = verifier;
}

export function getAuthConfigurationStatus() {
  return {
    authConfigured: activeTokenVerifier !== null,
  };
}

export function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return null;
  }
  const token = header.slice('Bearer '.length).trim();
  return token || null;
}

/**
 * Populates req.authUser if a valid Bearer token is provided, without blocking anonymous visitors.
 */
export async function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  if (req.authUser?.id || !activeTokenVerifier) {
    next();
    return;
  }

  const token = extractBearerToken(req);
  if (!token) {
    next();
    return;
  }

  try {
    const verifiedUser = await activeTokenVerifier(token);
    if (verifiedUser?.id) {
      req.authUser = verifiedUser;
    }
  } catch {
    // Ignore invalid optional tokens so public endpoints remain accessible
  }

  next();
}

/**
 * Enforces verified server-side authentication on protected endpoints.
 * Rejects anonymous requests and never trusts client-supplied user IDs.
 */
export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (req.authUser?.id) {
    next();
    return;
  }

  if (!activeTokenVerifier) {
    res.status(401).json({
      ok: false,
      code: 'AUTH_NOT_CONFIGURED',
      error:
        'Authentication required. Real server-side authentication has not been configured yet; anonymous submissions and interactions are disabled.',
    });
    return;
  }

  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({
      ok: false,
      code: 'UNAUTHORIZED',
      error: 'Authentication required. Please sign in to continue.',
    });
    return;
  }

  try {
    const verifiedUser = await activeTokenVerifier(token);
    if (!verifiedUser?.id) {
      res.status(401).json({
        ok: false,
        code: 'INVALID_TOKEN',
        error: 'Invalid or expired authentication token.',
      });
      return;
    }

    req.authUser = verifiedUser;
    next();
  } catch (err) {
    if (err instanceof HttpError && err.statusCode === 403) {
      res.status(403).json({
        ok: false,
        code: err.code || 'EMAIL_VERIFICATION_REQUIRED',
        error: err.message,
      });
      return;
    }

    res.status(401).json({
      ok: false,
      code: 'AUTH_VERIFICATION_FAILED',
      error: 'Unable to verify authentication credentials.',
    });
  }
}

/**
 * Enforces role-based access control using the server-verified req.authUser.role.
 * Never trusts role values sent by the client.
 */
export function requireRole(...allowedRoles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.authUser?.id) {
      res.status(401).json({
        ok: false,
        code: 'UNAUTHORIZED',
        error: 'Authentication required.',
      });
      return;
    }

    if (!req.authUser.role || !allowedRoles.includes(req.authUser.role)) {
      res.status(403).json({
        ok: false,
        code: 'FORBIDDEN',
        error: 'Forbidden: insufficient permissions for this resource.',
      });
      return;
    }

    next();
  };
}

export const requireAdmin = requireRole('admin');

/**
 * Strictly Firebase-only identity verification middleware (e.g. for POST /api/auth/sync).
 * - NEVER accepts legacy JWT tokens.
 * - Verifies revocation status (`checkRevoked = true`).
 * - Does NOT require a pre-existing MongoDB user document.
 */
export async function requireFirebaseIdentity(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const adminAuth = getFirebaseAdminAuth();
  if (!adminAuth) {
    res.status(503).json({
      ok: false,
      code: 'FIREBASE_NOT_CONFIGURED',
      error: 'Firebase authentication is not configured on the server.',
    });
    return;
  }

  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({
      ok: false,
      code: 'UNAUTHORIZED',
      error: 'A valid Firebase ID token is required.',
    });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token, true);
    if (!decoded?.uid) {
      res.status(401).json({
        ok: false,
        code: 'INVALID_FIREBASE_TOKEN',
        error: 'Invalid Firebase ID token.',
      });
      return;
    }

    req.firebaseIdentity = {
      uid: decoded.uid,
      email: typeof decoded.email === 'string' ? decoded.email.trim().toLowerCase() : undefined,
      emailVerified: decoded.email_verified === true,
      name: typeof decoded.name === 'string' ? decoded.name.trim() : undefined,
      picture: typeof decoded.picture === 'string' ? decoded.picture.trim() : undefined,
    };
    next();
  } catch {
    res.status(401).json({
      ok: false,
      code: 'INVALID_FIREBASE_TOKEN',
      error: 'Invalid, expired, or revoked Firebase ID token.',
    });
  }
}
