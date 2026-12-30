import { Router, type NextFunction, type Request, type Response } from 'express';
import {
  addGuideComment,
  bookmarkGuide,
  getPublishedGuideById,
  likeGuide,
  listGamesWithPublishedGuides,
  listGuideComments,
  listPublishedGuides,
  listPublishedGuidesByGameSlug,
  removeBookmark,
  unlikeGuide,
} from '../controllers/guides.controller.js';
import {
  handleCreateGuide,
  updateStructuredGuide,
  uploadGuideImages,
} from '../controllers/structuredGuides.controller.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import {
  uploadMultipleImages,
  uploadSingleImage,
} from '../middleware/upload.js';

const router = Router();

// Maps & Locations keeps its exact single-image multipart middleware;
// structured guide categories accept JSON payloads with pre-uploaded image URLs.
function conditionalMapImageUpload(
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (String(req.params.type ?? '').toLowerCase() === 'maps') {
    uploadSingleImage('image')(req, res, next);
    return;
  }
  next();
}

// Guide-type aggregation/slug routes (must precede /:type/:id)
router.get('/:type/games', listGamesWithPublishedGuides);
router.get('/:type/game/:slug', listPublishedGuidesByGameSlug);

// Multi-image upload endpoint for structured guide categories
router.post(
  '/:type/images',
  requireAuth,
  uploadMultipleImages('images', 10),
  uploadGuideImages
);

// :type accepts maps | levels | optimization_guides | tips_tricks
router.get('/:type', listPublishedGuides);
router.post('/:type', requireAuth, conditionalMapImageUpload, handleCreateGuide);
router.get('/:type/:id', optionalAuth, getPublishedGuideById);
router.patch('/:type/:id', requireAuth, updateStructuredGuide);

// Consistent interactions across all four guide collections
router.post('/:type/:id/like', requireAuth, likeGuide);
router.delete('/:type/:id/like', requireAuth, unlikeGuide);
router.post('/:type/:id/bookmark', requireAuth, bookmarkGuide);
router.delete('/:type/:id/bookmark', requireAuth, removeBookmark);
router.get('/:type/:id/comments', listGuideComments);
router.post('/:type/:id/comments', requireAuth, addGuideComment);

export default router;
