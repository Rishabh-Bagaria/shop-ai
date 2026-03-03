import { Router } from 'express';
import { requireAuth } from '../../middleware/auth/requireAuth.js';
import { requireObjectBody } from '../../middleware/validateRequest.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { getMyProfile, putMyProfile } from './user.profile.controller.js';

const router = Router();

router.get('/users/me/profile', requireAuth, asyncHandler(getMyProfile));
router.put('/users/me/profile', requireAuth, requireObjectBody, asyncHandler(putMyProfile));

export default router;
