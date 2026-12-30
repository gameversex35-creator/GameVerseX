import type { NextFunction, Request, Response } from 'express';

interface RateLimitOptions {
  windowMs: number;
  maxRequests: number;
  message: string;
  keyPrefix: string;
}

interface BucketEntry {
  count: number;
  resetAt: number;
}

/**
 * Lightweight zero-dependency in-memory sliding-window rate limiter.
 * Suitable for single-instance Express deployments; replace store with Redis for multi-instance scale.
 */
export function createRateLimiter(options: RateLimitOptions) {
  const buckets = new Map<string, BucketEntry>();

  // Periodic cleanup to avoid unbounded memory growth
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of buckets.entries()) {
      if (entry.resetAt <= now) {
        buckets.delete(key);
      }
    }
  }, Math.max(options.windowMs, 60_000));
  if (typeof cleanupTimer.unref === 'function') {
    cleanupTimer.unref();
  }

  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const userKey = req.authUser?.id ? `:u:${req.authUser.id}` : '';
    const key = `${options.keyPrefix}:${clientIp}${userKey}`;

    const existing = buckets.get(key);
    if (!existing || existing.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }

    if (existing.count >= options.maxRequests) {
      const retryAfterSec = Math.max(
        1,
        Math.ceil((existing.resetAt - now) / 1000)
      );
      res.setHeader('Retry-After', String(retryAfterSec));
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        error: options.message,
      });
      return;
    }

    existing.count += 1;
    next();
  };
}

export const loginRateLimiter = createRateLimiter({
  keyPrefix: 'auth-login',
  windowMs: 15 * 60 * 1000,
  maxRequests: 15,
  message: 'Too many sign-in attempts. Please wait a few minutes and try again.',
});

export const registerRateLimiter = createRateLimiter({
  keyPrefix: 'auth-register',
  windowMs: 60 * 60 * 1000,
  maxRequests: 10,
  message: 'Too many account creation attempts. Please try again later.',
});

export const forgotPasswordRateLimiter = createRateLimiter({
  keyPrefix: 'auth-forgot-password',
  windowMs: 15 * 60 * 1000,
  maxRequests: 5,
  message: 'Too many password reset requests. Please try again in 15 minutes.',
});

export const resendVerificationRateLimiter = createRateLimiter({
  keyPrefix: 'auth-resend-verification',
  windowMs: 15 * 60 * 1000,
  maxRequests: 3,
  message:
    'Too many verification email requests. Please wait a few minutes before requesting another.',
});

export const resetPasswordRateLimiter = createRateLimiter({
  keyPrefix: 'auth-reset-password',
  windowMs: 15 * 60 * 1000,
  maxRequests: 10,
  message: 'Too many password reset attempts. Please try again later.',
});
