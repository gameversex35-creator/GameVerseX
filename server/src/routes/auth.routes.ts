import { Router } from 'express';
import {
  forgotPassword,
  getAuthStatus,
  getMe,
  login,
  logout,
  refresh,
  register,
  resendVerification,
  resetPassword,
  updateMe,
  verifyEmail,
} from '../controllers/auth.controller.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import {
  forgotPasswordRateLimiter,
  loginRateLimiter,
  registerRateLimiter,
  resendVerificationRateLimiter,
  resetPasswordRateLimiter,
} from '../middleware/rateLimit.js';

const router = Router();

router.get('/status', optionalAuth, getAuthStatus);
router.post('/register', registerRateLimiter, register);
router.post('/verify-email', verifyEmail);
router.post(
  '/resend-verification',
  requireAuth,
  resendVerificationRateLimiter,
  resendVerification
);
router.post('/login', loginRateLimiter, login);
router.post('/forgot-password', forgotPasswordRateLimiter, forgotPassword);
router.post('/reset-password', resetPasswordRateLimiter, resetPassword);
router.post('/refresh', refresh);
router.post('/logout', optionalAuth, logout);
router.get('/me', requireAuth, getMe);
router.patch('/me', requireAuth, updateMe);

export default router;
