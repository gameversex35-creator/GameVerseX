import { Router } from 'express';
import {
  createMarketplaceListing,
  getMarketplaceListingById,
  listMarketplaceCategories,
  listMarketplaceListings,
} from '../controllers/marketplace.controller.js';

const router = Router();

router.get('/categories', listMarketplaceCategories);
router.get('/listings', listMarketplaceListings);
router.post('/listings', createMarketplaceListing);
router.get('/listings/:id', getMarketplaceListingById);

export default router;
