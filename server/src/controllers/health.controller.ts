import type { Request, Response } from 'express';
import { getHealthSnapshot } from '../services/health.service.js';

export function getHealth(_req: Request, res: Response): void {
  const snapshot = getHealthSnapshot();
  const statusCode = snapshot.database.isConnected ? 200 : 503;
  res.status(statusCode).json({
    ok: snapshot.database.isConnected,
    ...snapshot,
  });
}
