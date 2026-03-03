import { Router } from 'express';
import { requireAuth } from '../../middleware/auth/requireAuth.js';
import { requireObjectBody } from '../../middleware/validateRequest.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { deleteCart, deleteCartItem, getMyCart, patchCartItem, putCartItems } from './cart.controller.js';

const router = Router();

router.get('/cart', requireAuth, asyncHandler(getMyCart));
router.put('/cart/items', requireAuth, requireObjectBody, asyncHandler(putCartItems));
router.patch('/cart/items/:productId', requireAuth, requireObjectBody, asyncHandler(patchCartItem));
router.delete('/cart/items/:productId', requireAuth, asyncHandler(deleteCartItem));
router.delete('/cart', requireAuth, asyncHandler(deleteCart));

export default router;
