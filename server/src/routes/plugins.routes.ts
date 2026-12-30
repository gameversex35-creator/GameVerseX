import { Router } from 'express';
import {
  createPlugin,
  createPluginReview,
  deletePluginReview,
  discoverPlugins,
  getOwnPluginById,
  getPluginBySlug,
  listMyPluginSubmissions,
  listPluginCategories,
  listPluginReviews,
  listPlugins,
  trackPluginDownload,
  updatePlugin,
  updatePluginReview,
  uploadPluginImages,
} from '../controllers/plugins.controller.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { uploadMultipleImages } from '../middleware/upload.js';

const router = Router();

// Public discovery & catalog routes
router.get('/categories', listPluginCategories);
router.get('/discover', discoverPlugins);
router.get('/', listPlugins);

// Authenticated developer & upload routes (must precede /:slug)
router.get('/my-submissions', requireAuth, listMyPluginSubmissions);
router.get('/by-id/:id', requireAuth, getOwnPluginById);
router.post('/images', requireAuth, uploadMultipleImages('images', 8), uploadPluginImages);
router.post('/', requireAuth, createPlugin);
router.patch('/:id', requireAuth, updatePlugin);

// Public plugin detail, download tracking, and reviews
router.get('/:slug', optionalAuth, getPluginBySlug);
router.post('/:slug/download', trackPluginDownload);
router.get('/:slug/reviews', listPluginReviews);
router.post('/:slug/reviews', requireAuth, createPluginReview);
router.patch('/:slug/reviews/:reviewId', requireAuth, updatePluginReview);
router.delete('/:slug/reviews/:reviewId', requireAuth, deletePluginReview);

export default router;
