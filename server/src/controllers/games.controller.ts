import type { Request, Response } from 'express';
import { GameModel } from '../models/index.js';
import { HttpError } from '../middleware/errorHandler.js';

export async function listGames(req: Request, res: Response): Promise<void> {
  const { genre, platform, q } = req.query;
  const filter: Record<string, unknown> = {};

  if (typeof genre === 'string' && genre.trim()) {
    filter.genres = genre.trim();
  }
  if (typeof platform === 'string' && platform.trim()) {
    filter.platforms = platform.trim();
  }
  if (typeof q === 'string' && q.trim()) {
    filter.$text = { $search: q.trim() };
  }

  const games = await GameModel.find(filter)
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  res.json({ ok: true, data: games });
}

export async function getGameBySlug(
  req: Request,
  res: Response
): Promise<void> {
  const slug = String(req.params.slug ?? '').toLowerCase();
  const game = await GameModel.findOne({ slug }).lean();

  if (!game) {
    throw new HttpError(404, 'Game not found');
  }

  res.json({ ok: true, data: game });
}

export async function createGame(req: Request, res: Response): Promise<void> {
  const game = await GameModel.create(req.body);
  res.status(201).json({ ok: true, data: game });
}
