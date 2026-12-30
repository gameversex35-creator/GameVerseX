import type { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';

export class HttpError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'HttpError';
  }
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof HttpError) {
    res.status(err.statusCode).json({
      ok: false,
      error: err.message,
    });
    return;
  }

  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({
      ok: false,
      error: 'Invalid JSON request payload.',
    });
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    res.status(400).json({
      ok: false,
      error: 'Validation failed',
      details: Object.values(err.errors).map((e) => e.message),
    });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({
      ok: false,
      error: `Invalid identifier for field "${err.path}"`,
    });
    return;
  }

  if (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: number }).code === 11000
  ) {
    res.status(409).json({
      ok: false,
      error: 'Duplicate record violates unique constraint',
    });
    return;
  }

  const message =
    err instanceof Error ? err.message : 'Internal server error';

  res.status(500).json({
    ok: false,
    error: message,
  });
}
