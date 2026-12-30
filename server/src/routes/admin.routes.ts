import { Router } from 'express';
import {
  getAdminOverview,
  listAdminGuides,
  listAdminPlugins,
  listAdminUsers,
  updateGuideModerationStatus,
  updatePluginModerationStatus,
  updateUserRole,
} from '../controllers/admin.controller.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();

// Every admin route requires a verified token AND backend-verified admin role
router.use(requireAuth, requireAdmin);

router.get('/overview', getAdminOverview);
router.get('/guides/:type', listAdminGuides);
router.patch('/guides/:type/:id/status', updateGuideModerationStatus);
router.get('/plugins', listAdminPlugins);
router.patch('/plugins/:id/status', updatePluginModerationStatus);
router.get('/users', listAdminUsers);
router.patch('/users/:id/role', updateUserRole);

export default router;
