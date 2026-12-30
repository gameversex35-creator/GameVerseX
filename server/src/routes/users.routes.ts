import { Router } from 'express';
import {
  getUserByUsername,
  listUsers,
} from '../controllers/users.controller.js';

const router = Router();

router.get('/', listUsers);
router.get('/:username', getUserByUsername);

export default router;
