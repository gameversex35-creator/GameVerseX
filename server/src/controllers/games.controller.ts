import type { Request, Response } from 'express';
import { GameModel } from '../models/index.js';
import { HttpError } from '../middleware/errorHandler.js';
import { sanitizePlainText } from '../utils/sanitize.js';

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isSafeImageUrl(url: string): boolean {
  return (
    url.startsWith('https://') ||
    url.startsWith('http://') ||
    url.startsWith('/uploads/')
  );
}

function sanitizeStringArray(value: unknown, maxItems = 20, maxLen = 60): string[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) {
    throw new HttpError(400, 'Expected an array of strings.');
  }
  const result: string[] = [];
  for (const item of value) {
    if (typeof item !== 'string') {
      throw new HttpError(400, 'Array entries must be strings.');
    }
    const clean = sanitizePlainText(item).slice(0, maxLen);
    if (clean && !result.includes(clean)) {
      result.push(clean);
    }
    if (result.length >= maxItems) break;
  }
  return result;
}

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
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    throw new HttpError(400, 'Invalid request payload.');
  }

  const body = req.body as Record<string, unknown>;
  const name = sanitizePlainText(body.name);
  const rawSlug = sanitizePlainText(body.slug).toLowerCase();
  const description = sanitizePlainText(body.description);
  const coverImage = sanitizePlainText(body.coverImage);
  const developer = sanitizePlainText(body.developer);
  const publisher = sanitizePlainText(body.publisher);

  if (!name || name.length > 140) {
    throw new HttpError(400, 'Game name is required and must be 140 characters or fewer.');
  }
  if (!rawSlug || rawSlug.length > 160 || !SLUG_REGEX.test(rawSlug)) {
    throw new HttpError(400, 'A valid lowercase hyphenated slug is required.');
  }
  if (!description || description.length > 5000) {
    throw new HttpError(400, 'Game description is required.');
  }
  if (!coverImage || !isSafeImageUrl(coverImage)) {
    throw new HttpError(400, 'A valid cover image URL is required.');
  }
  if (!developer || developer.length > 140) {
    throw new HttpError(400, 'Developer name is required.');
  }
  if (!publisher || publisher.length > 140) {
    throw new HttpError(400, 'Publisher name is required.');
  }

  const platforms = sanitizeStringArray(body.platforms);
  const genres = sanitizeStringArray(body.genres);

  let releaseDate: Date | undefined;
  if (body.releaseDate !== undefined && body.releaseDate !== null && body.releaseDate !== '') {
    if (typeof body.releaseDate !== 'string' && !(body.releaseDate instanceof Date)) {
      throw new HttpError(400, 'Invalid releaseDate format.');
    }
    const parsed = new Date(body.releaseDate);
    if (Number.isNaN(parsed.getTime())) {
      throw new HttpError(400, 'Invalid releaseDate value.');
    }
    releaseDate = parsed;
  }

  const gameData: Record<string, unknown> = {
    name,
    slug: rawSlug,
    description,
    coverImage,
    developer,
    publisher,
    platforms,
    genres,
  };
  if (releaseDate) {
    gameData.releaseDate = releaseDate;
  }

  const game = await GameModel.create(gameData);
  res.status(201).json({ ok: true, data: game });
}
