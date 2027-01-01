import { Router } from 'express';
import {
  createGame,
  getGameBySlug,
  listGames,
} from '../controllers/games.controller.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', listGames);
router.get('/:slug', getGameBySlug);
router.post('/', requireAuth, requireAdmin, createGame);

export default router;
