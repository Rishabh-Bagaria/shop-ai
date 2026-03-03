import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { postAiCommand } from '../controllers/aiController.js';
import { requireAuth } from '../middleware/auth/requireAuth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireObjectBody } from '../middleware/validateRequest.js';

const router = Router();

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    messages: ['Rate limit exceeded. Please try again in a moment.'],
    cart: [],
    nextAction: 'NONE',
    orderId: null,
    productSuggestions: [],
    aiState: null
  }
});

router.post('/ai/command', requireAuth, aiLimiter, requireObjectBody, asyncHandler(postAiCommand));

export default router;
