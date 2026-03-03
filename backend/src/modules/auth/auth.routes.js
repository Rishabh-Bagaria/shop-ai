import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { requireObjectBody } from '../../middleware/validateRequest.js';
import { requireAuth } from '../../middleware/auth/requireAuth.js';
import { getMe, postSignin, postSignout, postSignup } from './auth.controller.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many authentication attempts. Please try again shortly.'
  }
});

router.post('/auth/signup', authLimiter, requireObjectBody, asyncHandler(postSignup));
router.post('/auth/signin', authLimiter, requireObjectBody, asyncHandler(postSignin));
router.post('/auth/signout', asyncHandler(postSignout));
router.get('/auth/me', requireAuth, asyncHandler(getMe));

export default router;
