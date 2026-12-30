import type { Request, Response } from 'express';
import {
  GameCategoryModel,
  GameDiscoveryModel,
  GameModel,
} from '../models/index.js';

export async function listDiscoveryCategories(
  _req: Request,
  res: Response
): Promise<void> {
  const categories = await GameCategoryModel.find()
    .sort({ sortOrder: 1, name: 1 })
    .lean();

  res.json({ ok: true, data: categories });
}

/**
 * Retrieves curated discovery placements referencing the shared `games` catalog,
 * along with the latest catalog titles from `games` without duplicating game data.
 */
export async function getGameDiscoveryFeed(
  req: Request,
  res: Response
): Promise<void> {
  const { section } = req.query;
  const discoveryFilter: Record<string, unknown> = { isActive: true };

  if (typeof section === 'string' && section.trim()) {
    discoveryFilter.section = section.trim();
  }

  const [placements, catalogGames, categories] = await Promise.all([
    GameDiscoveryModel.find(discoveryFilter)
      .populate('game')
      .populate('categories', 'name slug icon')
      .sort({ featuredRank: 1, createdAt: -1 })
      .limit(40)
      .lean(),
    GameModel.find().sort({ createdAt: -1 }).limit(24).lean(),
    GameCategoryModel.find().sort({ sortOrder: 1, name: 1 }).lean(),
  ]);

  res.json({
    ok: true,
    data: {
      placements,
      catalogGames,
      categories,
    },
  });
}
