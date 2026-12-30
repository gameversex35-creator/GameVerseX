import { Router } from 'express';
import {
  getGameDiscoveryFeed,
  listDiscoveryCategories,
} from '../controllers/discovery.controller.js';

const router = Router();

router.get('/', getGameDiscoveryFeed);
router.get('/categories', listDiscoveryCategories);

export default router;
