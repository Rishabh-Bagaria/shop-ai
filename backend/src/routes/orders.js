import { Router } from 'express';
import { getOrder, getOrderItems, postOrder } from '../controllers/ordersController.js';
import { requireAuth } from '../middleware/auth/requireAuth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireObjectBody } from '../middleware/validateRequest.js';

const router = Router();

router.post('/orders', requireAuth, requireObjectBody, asyncHandler(postOrder));
router.get('/orders/:id', requireAuth, asyncHandler(getOrder));
router.get('/orders/:id/items', requireAuth, asyncHandler(getOrderItems));

export default router;
