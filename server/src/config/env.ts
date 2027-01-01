import crypto from 'node:crypto';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load root .env first, then server/.env if present (never hardcode credentials)
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const WEBSITE_DB_NAME =
  (process.env.WEBSITE_DB_NAME ?? '').trim() || 'gameversex_website';

const nodeEnv = process.env.NODE_ENV ?? 'development';
const isProduction = nodeEnv === 'production';

function resolveJwtSecret(envKey: 'JWT_ACCESS_SECRET' | 'JWT_REFRESH_SECRET'): string {
  const configured = (process.env[envKey] ?? '').trim();
  if (configured) {
    if (isProduction && configured.length < 32) {
      throw new Error(
        `Weak ${envKey} in production mode: secret must be at least 32 characters long.`
      );
    }
    return configured;
  }

  if (isProduction) {
    throw new Error(
      `Missing ${envKey} environment variable in production mode.`
    );
  }

  console.warn(
    `[GameVerseX Website API] ${envKey} is not set; using ephemeral development key for this process.`
  );
  return crypto.randomBytes(32).toString('hex');
}

function resolveCookieSameSite(): 'none' | 'lax' | 'strict' {
  const raw = (process.env.COOKIE_SAME_SITE ?? '').trim().toLowerCase();
  if (raw === 'none' || raw === 'lax' || raw === 'strict') {
    return raw;
  }
  // Separate Vercel frontend and Render backend domains require SameSite=None; Secure in production
  return isProduction ? 'none' : 'lax';
}

const cookieSameSite = resolveCookieSameSite();
const cookieSecure = isProduction || cookieSameSite === 'none';

export const env = {
  nodeEnv,
  isProduction,
  port: Number(process.env.PORT ?? 5000),
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  appPublicUrl: (
    process.env.APP_PUBLIC_URL ??
    process.env.CORS_ORIGIN ??
    'http://localhost:5173'
  ).replace(/\/+$/, ''),
  websiteMongoUri: process.env.WEBSITE_MONGODB_URI ?? '',
  jwtAccessSecret: resolveJwtSecret('JWT_ACCESS_SECRET'),
  jwtRefreshSecret: resolveJwtSecret('JWT_REFRESH_SECRET'),
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
  cookieSameSite,
  cookieSecure,
  emailProvider: (process.env.EMAIL_PROVIDER ?? 'none').trim().toLowerCase(),
  emailApiKey: (process.env.EMAIL_API_KEY ?? '').trim(),
  emailFrom: (process.env.EMAIL_FROM ?? '').trim(),
  firebaseProjectId: (process.env.FIREBASE_PROJECT_ID ?? '').trim(),
  firebaseClientEmail: (process.env.FIREBASE_CLIENT_EMAIL ?? '').trim(),
  firebasePrivateKey: process.env.FIREBASE_PRIVATE_KEY ?? '',
  rawgApiKey: (process.env.RAWG_API_KEY ?? '').trim(),
  uploadsDir: (process.env.UPLOADS_DIR ?? '').trim(),
} as const;
