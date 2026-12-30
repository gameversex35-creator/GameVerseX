import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';
import { getFirebaseAdminAuth } from '../config/firebaseAdmin.js';
import { UserModel } from '../models/index.js';
import {
  registerAuthTokenVerifier,
  type AuthenticatedUser,
} from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';
import {
  sendPasswordResetEmail,
  sendVerificationEmail,
} from './email.service.js';
import { sanitizePlainText } from '../utils/sanitize.js';

const BCRYPT_SALT_ROUNDS = 12;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-z0-9_-]{3,32}$/;
const EMAIL_VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000; // 1 hour

// Precomputed dummy hash to equalize timing on unknown-email logins
const DUMMY_PASSWORD_HASH = bcrypt.hashSync(
  crypto.randomBytes(24).toString('hex'),
  BCRYPT_SALT_ROUNDS
);

interface AccessTokenPayload {
  sub: string;
  username: string;
  role: string;
  tokenVersion: number;
  type: 'access';
}

interface RefreshTokenPayload {
  sub: string;
  tokenVersion: number;
  rememberMe: boolean;
  type: 'refresh';
}

export interface SafeUserProfile {
  _id: string;
  username: string;
  displayName: string;
  email: string;
  isEmailVerified: boolean;
  profileImage: string;
  bio: string;
  role: string;
  createdAt: Date;
  updatedAt: Date;
}

function generateOneTimeToken(): { rawToken: string; tokenHash: string } {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashOneTimeToken(rawToken);
  return { rawToken, tokenHash };
}

function hashOneTimeToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

function formatSafeUser(user: Record<string, unknown>): SafeUserProfile {
  return {
    _id: String(user._id),
    username: String(user.username ?? ''),
    displayName: String(user.displayName ?? ''),
    email: String(user.email ?? ''),
    isEmailVerified: Boolean(user.isEmailVerified),
    profileImage: String(user.profileImage ?? ''),
    bio: String(user.bio ?? ''),
    role: String(user.role ?? 'user'),
    createdAt: user.createdAt as Date,
    updatedAt: user.updatedAt as Date,
  };
}

function validatePasswordStrength(password: unknown): string {
  if (typeof password !== 'string') {
    throw new HttpError(400, 'Password is required.');
  }
  if (password.length < 8 || password.length > 128) {
    throw new HttpError(
      400,
      'Password must be between 8 and 128 characters long.'
    );
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    throw new HttpError(
      400,
      'Password must include at least one letter and one number.'
    );
  }
  return password;
}

function signAccessToken(user: {
  _id: unknown;
  username: string;
  role: string;
  tokenVersion: number;
}): string {
  const payload: AccessTokenPayload = {
    sub: String(user._id),
    username: user.username,
    role: user.role,
    tokenVersion: user.tokenVersion,
    type: 'access',
  };

  return jwt.sign(payload, env.jwtAccessSecret, {
    expiresIn: env.jwtAccessExpiresIn as SignOptions['expiresIn'],
  });
}

function signRefreshToken(user: {
  _id: unknown;
  tokenVersion: number;
  rememberMe: boolean;
}): string {
  const payload: RefreshTokenPayload = {
    sub: String(user._id),
    tokenVersion: user.tokenVersion,
    rememberMe: user.rememberMe === true,
    type: 'refresh',
  };

  return jwt.sign(payload, env.jwtRefreshSecret, {
    expiresIn: env.jwtRefreshExpiresIn as SignOptions['expiresIn'],
  });
}

export async function verifyAccessToken(
  token: string
): Promise<AuthenticatedUser | null> {
  try {
    const decoded = jwt.verify(
      token,
      env.jwtAccessSecret
    ) as Partial<AccessTokenPayload>;

    if (
      !decoded ||
      decoded.type !== 'access' ||
      !decoded.sub ||
      typeof decoded.tokenVersion !== 'number' ||
      !Number.isInteger(decoded.tokenVersion)
    ) {
      return null;
    }

    const user = await UserModel.findById(decoded.sub)
      .select('_id username role +tokenVersion')
      .lean();

    if (!user) {
      return null;
    }

    const currentVersion =
      typeof user.tokenVersion === 'number' ? user.tokenVersion : 0;
    if (decoded.tokenVersion !== currentVersion) {
      return null;
    }

    return {
      id: String(user._id),
      username: String(user.username),
      role: String(user.role),
    };
  } catch {
    return null;
  }
}

/**
 * Verifies a Firebase ID token via Firebase Admin SDK and resolves the verified
 * Firebase UID to the existing MongoDB User `_id` without trusting frontend claims.
 * Returns null if Firebase Admin is unconfigured, the token is invalid/revoked,
 * or no MongoDB user document is linked to this Firebase UID yet.
 */
export async function verifyFirebaseIdToken(
  token: string
): Promise<AuthenticatedUser | null> {
  const adminAuth = getFirebaseAdminAuth();
  if (!adminAuth) {
    return null;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token, true);
    if (!decoded?.uid) {
      return null;
    }

    // Use collection.findOne so strictQuery does not strip firebaseUid before Phase 2B updates User.model.ts
    const user = (await UserModel.collection.findOne(
      { firebaseUid: decoded.uid },
      { projection: { _id: 1, username: 1, role: 1 } }
    )) as { _id: unknown; username?: string; role?: string } | null;

    if (!user?._id) {
      return null;
    }

    return {
      id: String(user._id),
      username: user.username ? String(user.username) : undefined,
      role: user.role ? String(user.role) : undefined,
      firebaseUid: decoded.uid,
      email: decoded.email,
      emailVerified: Boolean(decoded.email_verified),
    };
  } catch {
    return null;
  }
}

/**
 * Dual-mode verifier for Phase 2A transition:
 * tries Firebase ID token verification first (when configured), then falls back
 * to the existing legacy JWT verifier so current authentication keeps working.
 */
export async function verifyWebsiteAuthToken(
  token: string
): Promise<AuthenticatedUser | null> {
  const firebaseUser = await verifyFirebaseIdToken(token);
  if (firebaseUser) {
    return firebaseUser;
  }
  return verifyAccessToken(token);
}

export function initializeWebsiteAuthVerifier(): void {
  // Initialize Firebase Admin once at app startup (safe no-op if env vars not set yet)
  getFirebaseAdminAuth();
  registerAuthTokenVerifier(verifyWebsiteAuthToken);
}

export async function registerUser(input: {
  username: unknown;
  displayName?: unknown;
  email: unknown;
  password: unknown;
}) {
  const username = sanitizePlainText(input.username).toLowerCase();
  const displayNameInput = sanitizePlainText(input.displayName);
  const email = sanitizePlainText(input.email).toLowerCase();
  const password = validatePasswordStrength(input.password);

  if (!USERNAME_REGEX.test(username)) {
    throw new HttpError(
      400,
      'Username must be 3–32 characters and contain only lowercase letters, numbers, underscores, or hyphens.'
    );
  }

  if (!EMAIL_REGEX.test(email)) {
    throw new HttpError(400, 'Please enter a valid email address.');
  }

  const displayName = displayNameInput || username;
  if (displayName.length > 64) {
    throw new HttpError(400, 'Display name must be 64 characters or fewer.');
  }

  const [existingEmail, existingUsername] = await Promise.all([
    UserModel.findOne({ email }).select('_id').lean(),
    UserModel.findOne({ username }).select('_id').lean(),
  ]);

  if (existingEmail) {
    throw new HttpError(409, 'An account with this email already exists.');
  }
  if (existingUsername) {
    throw new HttpError(409, 'This username is already taken.');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
  const { rawToken, tokenHash } = generateOneTimeToken();
  const expiresAt = new Date(Date.now() + EMAIL_VERIFICATION_TTL_MS);

  const created = await UserModel.create({
    username,
    displayName,
    email,
    passwordHash,
    tokenVersion: 0,
    isEmailVerified: false,
    emailVerificationTokenHash: tokenHash,
    emailVerificationExpiresAt: expiresAt,
    role: 'user',
  });

  const verifyUrl = `${env.appPublicUrl}/verify-email?token=${encodeURIComponent(rawToken)}`;
  const emailResult = await sendVerificationEmail({
    to: email,
    displayName,
    verifyUrl,
  });

  const safeUser = formatSafeUser(created.toObject() as Record<string, unknown>);
  const accessToken = signAccessToken({
    _id: created._id,
    username: safeUser.username,
    role: safeUser.role,
    tokenVersion: 0,
  });
  const refreshToken = signRefreshToken({
    _id: created._id,
    tokenVersion: 0,
    rememberMe: true,
  });

  return {
    user: safeUser,
    accessToken,
    refreshToken,
    verificationEmailSent: emailResult.delivered,
  };
}

export async function verifyEmailWithToken(rawTokenInput: unknown) {
  const rawToken = typeof rawTokenInput === 'string' ? rawTokenInput.trim() : '';
  if (!rawToken || !/^[a-f0-9]{64}$/i.test(rawToken)) {
    throw new HttpError(400, 'Invalid or malformed verification token.');
  }

  const tokenHash = hashOneTimeToken(rawToken);
  const now = new Date();

  const user = await UserModel.findOne({
    emailVerificationTokenHash: tokenHash,
    emailVerificationExpiresAt: { $gt: now },
  })
    .select('+emailVerificationTokenHash +emailVerificationExpiresAt')
    .lean();

  if (!user) {
    throw new HttpError(
      400,
      'This verification link is invalid, has expired, or has already been used.'
    );
  }

  const updated = await UserModel.findByIdAndUpdate(
    user._id,
    {
      $set: {
        isEmailVerified: true,
        emailVerificationTokenHash: null,
        emailVerificationExpiresAt: null,
      },
    },
    { returnDocument: 'after' }
  ).lean();

  if (!updated) {
    throw new HttpError(404, 'Account not found.');
  }

  return formatSafeUser(updated as Record<string, unknown>);
}

export async function resendVerificationForUser(userId: string) {
  const user = await UserModel.findById(userId).lean();
  if (!user) {
    throw new HttpError(404, 'User account not found.');
  }

  if (user.isEmailVerified) {
    throw new HttpError(400, 'Your email address is already verified.');
  }

  const { rawToken, tokenHash } = generateOneTimeToken();
  const expiresAt = new Date(Date.now() + EMAIL_VERIFICATION_TTL_MS);

  await UserModel.updateOne(
    { _id: user._id },
    {
      $set: {
        emailVerificationTokenHash: tokenHash,
        emailVerificationExpiresAt: expiresAt,
      },
    }
  );

  const verifyUrl = `${env.appPublicUrl}/verify-email?token=${encodeURIComponent(rawToken)}`;
  const emailResult = await sendVerificationEmail({
    to: String(user.email),
    displayName: String(user.displayName || user.username),
    verifyUrl,
  });

  return {
    delivered: emailResult.delivered,
    configured: emailResult.configured,
  };
}

export async function loginUser(input: {
  email: unknown;
  password: unknown;
  rememberMe?: boolean;
}) {
  const email = sanitizePlainText(input.email).toLowerCase();
  const password = typeof input.password === 'string' ? input.password : '';
  const rememberMe = input.rememberMe === true;

  if (!EMAIL_REGEX.test(email) || !password) {
    throw new HttpError(400, 'Valid email and password are required.');
  }

  const user = await UserModel.findOne({ email })
    .select('+passwordHash +tokenVersion')
    .lean();

  if (!user || !user.passwordHash) {
    await bcrypt.compare(password, DUMMY_PASSWORD_HASH);
    throw new HttpError(401, 'Invalid email or password.');
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    throw new HttpError(401, 'Invalid email or password.');
  }

  const safeUser = formatSafeUser(user as Record<string, unknown>);
  const tokenVersion =
    typeof user.tokenVersion === 'number' ? user.tokenVersion : 0;

  const accessToken = signAccessToken({
    _id: user._id,
    username: safeUser.username,
    role: safeUser.role,
    tokenVersion,
  });
  const refreshToken = signRefreshToken({
    _id: user._id,
    tokenVersion,
    rememberMe,
  });

  return {
    user: safeUser,
    accessToken,
    refreshToken,
    rememberMe,
  };
}

export async function requestPasswordResetByEmail(emailInput: unknown) {
  const email = sanitizePlainText(emailInput).toLowerCase();
  if (!EMAIL_REGEX.test(email)) {
    throw new HttpError(400, 'Please enter a valid email address.');
  }

  const user = await UserModel.findOne({ email })
    .select('_id email displayName username')
    .lean();

  if (!user) {
    // Always return generic result so account existence is never exposed
    return { delivered: false, configured: true };
  }

  const { rawToken, tokenHash } = generateOneTimeToken();
  const expiresAt = new Date(Date.now() + PASSWORD_RESET_TTL_MS);

  await UserModel.updateOne(
    { _id: user._id },
    {
      $set: {
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: expiresAt,
      },
    }
  );

  const resetUrl = `${env.appPublicUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;
  return sendPasswordResetEmail({
    to: String(user.email),
    displayName: String(user.displayName || user.username),
    resetUrl,
  });
}

export async function resetPasswordWithToken(input: {
  token: unknown;
  password: unknown;
}) {
  const rawToken = typeof input.token === 'string' ? input.token.trim() : '';
  if (!rawToken || !/^[a-f0-9]{64}$/i.test(rawToken)) {
    throw new HttpError(400, 'Invalid or malformed password reset token.');
  }

  const newPassword = validatePasswordStrength(input.password);
  const tokenHash = hashOneTimeToken(rawToken);
  const now = new Date();

  const user = await UserModel.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpiresAt: { $gt: now },
  })
    .select('_id')
    .lean();

  if (!user) {
    throw new HttpError(
      400,
      'This password reset link is invalid, has expired, or has already been used.'
    );
  }

  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_SALT_ROUNDS);

  await UserModel.updateOne(
    { _id: user._id },
    {
      $set: {
        passwordHash,
        passwordResetTokenHash: null,
        passwordResetExpiresAt: null,
      },
      $inc: { tokenVersion: 1 },
    }
  );
}

export async function refreshUserSession(refreshToken: string) {
  let decoded: Partial<RefreshTokenPayload>;
  try {
    decoded = jwt.verify(
      refreshToken,
      env.jwtRefreshSecret
    ) as Partial<RefreshTokenPayload>;
  } catch {
    throw new HttpError(401, 'Refresh session expired or invalid.');
  }

  if (!decoded || decoded.type !== 'refresh' || !decoded.sub) {
    throw new HttpError(401, 'Invalid refresh token.');
  }

  const user = await UserModel.findById(decoded.sub)
    .select('+tokenVersion')
    .lean();

  if (!user) {
    throw new HttpError(401, 'User account not found.');
  }

  const currentVersion =
    typeof user.tokenVersion === 'number' ? user.tokenVersion : 0;
  if (decoded.tokenVersion !== currentVersion) {
    throw new HttpError(401, 'Session has been revoked. Please sign in again.');
  }

  // Legacy or malformed claims fail safe to session-only (never escalate to persistent)
  const rememberMe = decoded.rememberMe === true;

  const safeUser = formatSafeUser(user as Record<string, unknown>);
  const accessToken = signAccessToken({
    _id: user._id,
    username: safeUser.username,
    role: safeUser.role,
    tokenVersion: currentVersion,
  });
  const nextRefreshToken = signRefreshToken({
    _id: user._id,
    tokenVersion: currentVersion,
    rememberMe,
  });

  return {
    user: safeUser,
    accessToken,
    refreshToken: nextRefreshToken,
    rememberMe,
  };
}

export async function revokeUserSessions(refreshToken?: string, userId?: string) {
  let targetUserId = userId;

  if (!targetUserId && refreshToken) {
    try {
      const decoded = jwt.verify(
        refreshToken,
        env.jwtRefreshSecret
      ) as Partial<RefreshTokenPayload>;
      if (decoded?.sub) {
        targetUserId = decoded.sub;
      }
    } catch {
      // Ignore expired refresh token during logout; cookie will still be cleared
    }
  }

  if (targetUserId) {
    await UserModel.updateOne(
      { _id: targetUserId },
      { $inc: { tokenVersion: 1 } }
    );
  }
}

export async function getCurrentUserProfile(userId: string) {
  const user = await UserModel.findById(userId).lean();
  if (!user) {
    throw new HttpError(404, 'User not found.');
  }
  return formatSafeUser(user as Record<string, unknown>);
}

export async function updateCurrentUserProfile(
  userId: string,
  input: {
    displayName?: unknown;
    bio?: unknown;
    profileImage?: unknown;
  }
) {
  const updates: Record<string, string> = {};

  if (input.displayName !== undefined) {
    const cleanName = sanitizePlainText(input.displayName);
    if (cleanName.length < 1 || cleanName.length > 64) {
      throw new HttpError(
        400,
        'Display name must be between 1 and 64 characters.'
      );
    }
    updates.displayName = cleanName;
  }

  if (input.bio !== undefined) {
    const cleanBio = sanitizePlainText(input.bio);
    if (cleanBio.length > 500) {
      throw new HttpError(400, 'Bio must be 500 characters or fewer.');
    }
    updates.bio = cleanBio;
  }

  if (input.profileImage !== undefined) {
    const cleanImg = sanitizePlainText(input.profileImage);
    if (
      cleanImg &&
      !cleanImg.startsWith('https://') &&
      !cleanImg.startsWith('http://') &&
      !cleanImg.startsWith('/uploads/')
    ) {
      throw new HttpError(400, 'Invalid profile image URL.');
    }
    updates.profileImage = cleanImg;
  }

  const updated = await UserModel.findByIdAndUpdate(
    userId,
    { $set: updates },
    { returnDocument: 'after', runValidators: true }
  ).lean();

  if (!updated) {
    throw new HttpError(404, 'User not found.');
  }

  return formatSafeUser(updated as Record<string, unknown>);
}
