import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';

/**
 * Prevents requests from hanging on Mongoose command buffering if MongoDB
 * drops after initial startup. Allows /api/health to always report status.
 */
export function requireDatabaseReady(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (req.path === '/health' || req.path.startsWith('/health/')) {
    next();
    return;
  }

  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      ok: false,
      code: 'DATABASE_UNAVAILABLE',
      error:
        'Database connection is currently unavailable. Please try again shortly.',
    });
    return;
  }

  next();
}
