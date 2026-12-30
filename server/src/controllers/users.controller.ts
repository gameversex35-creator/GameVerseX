import type { Request, Response } from 'express';
import { UserModel } from '../models/index.js';
import { HttpError } from '../middleware/errorHandler.js';

export async function listUsers(_req: Request, res: Response): Promise<void> {
  const users = await UserModel.find()
    .select('username displayName profileImage bio role createdAt updatedAt')
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  res.json({ ok: true, data: users });
}

export async function getUserByUsername(
  req: Request,
  res: Response
): Promise<void> {
  const username = String(req.params.username ?? '').toLowerCase();
  const user = await UserModel.findOne({ username })
    .select('username displayName profileImage bio role createdAt updatedAt')
    .lean();

  if (!user) {
    throw new HttpError(404, 'User not found');
  }

  res.json({ ok: true, data: user });
}
