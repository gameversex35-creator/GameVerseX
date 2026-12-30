import { Router } from 'express';
import {
  createGame,
  getGameBySlug,
  listGames,
} from '../controllers/games.controller.js';

const router = Router();

router.get('/', listGames);
router.get('/:slug', getGameBySlug);
router.post('/', createGame);

export default router;
