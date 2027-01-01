import { Router } from 'express';
import {
  createMarketplaceListing,
  getMarketplaceListingById,
  listMarketplaceCategories,
  listMarketplaceListings,
} from '../controllers/marketplace.controller.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/categories', listMarketplaceCategories);
router.get('/listings', listMarketplaceListings);
router.post('/listings', requireAuth, createMarketplaceListing);
router.get('/listings/:id', getMarketplaceListingById);

export default router;
