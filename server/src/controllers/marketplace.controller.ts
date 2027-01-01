import mongoose from 'mongoose';
import type { Request, Response } from 'express';
import {
  MarketplaceCategoryModel,
  MarketplaceListingModel,
} from '../models/index.js';
import { HttpError } from '../middleware/errorHandler.js';
import { sanitizePlainText } from '../utils/sanitize.js';

const MAX_LISTING_IMAGES = 8;

function isSafeImageUrl(url: string): boolean {
  return (
    url.startsWith('https://') ||
    url.startsWith('http://') ||
    url.startsWith('/uploads/')
  );
}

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
  const sellerId = req.authUser?.id;
  if (!sellerId || !mongoose.isValidObjectId(sellerId)) {
    throw new HttpError(401, 'Authentication required.');
  }

  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    throw new HttpError(400, 'Invalid request payload.');
  }

  const body = req.body as Record<string, unknown>;
  const title = sanitizePlainText(body.title);
  const description = sanitizePlainText(body.description);
  const categoryId = typeof body.category === 'string' ? body.category.trim() : '';

  if (!title || title.length > 140) {
    throw new HttpError(400, 'Listing title is required and must be 140 characters or fewer.');
  }
  if (!description || description.length > 5000) {
    throw new HttpError(400, 'Listing description is required.');
  }
  if (!categoryId || !mongoose.isValidObjectId(categoryId)) {
    throw new HttpError(400, 'A valid marketplace category ID is required.');
  }

  const categoryExists = await MarketplaceCategoryModel.findById(categoryId)
    .select('_id')
    .lean();
  if (!categoryExists) {
    throw new HttpError(400, 'Selected marketplace category does not exist.');
  }

  let images: string[] = [];
  if (body.images !== undefined) {
    if (!Array.isArray(body.images)) {
      throw new HttpError(400, 'Images must be an array of valid URLs.');
    }
    if (body.images.length > MAX_LISTING_IMAGES) {
      throw new HttpError(400, `A maximum of ${MAX_LISTING_IMAGES} images is allowed.`);
    }
    for (const img of body.images) {
      if (typeof img !== 'string') {
        throw new HttpError(400, 'Each image entry must be a URL string.');
      }
      const cleanImg = sanitizePlainText(img);
      if (!cleanImg || !isSafeImageUrl(cleanImg)) {
        throw new HttpError(400, 'Invalid image URL provided.');
      }
      images.push(cleanImg);
    }
  }

  let price: number | undefined;
  if (body.price !== undefined && body.price !== null && body.price !== '') {
    if (typeof body.price !== 'number' || !Number.isFinite(body.price) || body.price < 0) {
      throw new HttpError(400, 'Price must be a non-negative number.');
    }
    price = body.price;
  }

  // Always derive seller from verified req.authUser.id and enforce initial status='pending'
  const listingData: Record<string, unknown> = {
    title,
    description,
    seller: sellerId,
    category: categoryId,
    images,
    status: 'pending',
  };
  if (price !== undefined) {
    listingData.price = price;
  }

  const listing = await MarketplaceListingModel.create(listingData);
  res.status(201).json({ ok: true, data: listing });
}
