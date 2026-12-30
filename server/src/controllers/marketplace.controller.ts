import type { Request, Response } from 'express';
import {
  MarketplaceCategoryModel,
  MarketplaceListingModel,
} from '../models/index.js';
import { HttpError } from '../middleware/errorHandler.js';

export async function listMarketplaceCategories(
  _req: Request,
  res: Response
): Promise<void> {
  const categories = await MarketplaceCategoryModel.find()
    .sort({ sortOrder: 1, name: 1 })
    .lean();

  res.json({ ok: true, data: categories });
}

export async function listMarketplaceListings(
  req: Request,
  res: Response
): Promise<void> {
  const { category, q } = req.query;
  const filter: Record<string, unknown> = { status: 'active' };

  if (typeof category === 'string' && category.trim()) {
    filter.category = category.trim();
  }
  if (typeof q === 'string' && q.trim()) {
    filter.$text = { $search: q.trim() };
  }

  const listings = await MarketplaceListingModel.find(filter)
    .populate('seller', 'username displayName profileImage')
    .populate('category', 'name slug')
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  res.json({ ok: true, data: listings });
}

export async function getMarketplaceListingById(
  req: Request,
  res: Response
): Promise<void> {
  const listing = await MarketplaceListingModel.findById(
    String(req.params.id ?? '')
  )
    .populate('seller', 'username displayName profileImage')
    .populate('category', 'name slug')
    .lean();

  if (!listing) {
    throw new HttpError(404, 'Marketplace listing not found');
  }

  res.json({ ok: true, data: listing });
}

export async function createMarketplaceListing(
  req: Request,
  res: Response
): Promise<void> {
  const listing = await MarketplaceListingModel.create({
    ...req.body,
    status: 'pending',
  });
  res.status(201).json({ ok: true, data: listing });
}
