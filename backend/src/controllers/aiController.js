import { runAiCommand } from '../services/aiService.js';
import { getHydratedCart } from '../modules/cart/cart.service.js';

async function getFallbackCart(req) {
  if (!req.user?.id) {
    return [];
  }

  try {
    const cart = await getHydratedCart(req.user.id);
    return cart.items;
  } catch {
    return [];
  }
}

export async function postAiCommand(req, res) {
  try {
    const result = await runAiCommand({
      ...req.body,
      userId: req.user.id
    });
    res.json(result);
  } catch (error) {
    const fallbackCart = await getFallbackCart(req);

    if (error.status === 429) {
      return res.status(429).json({
        messages: ['Rate limit exceeded. Please try again in a moment.'],
        cart: fallbackCart,
        nextAction: 'NONE',
        orderId: null,
        productSuggestions: [],
        aiState: req.body?.aiState || null
      });
    }

    if (error.status === 402) {
      return res.status(402).json({
        messages: ['AI usage limit reached. Please add credits.'],
        cart: fallbackCart,
        nextAction: 'NONE',
        orderId: null,
        productSuggestions: [],
        aiState: req.body?.aiState || null
      });
    }

    if (error.status === 400) {
      return res.status(400).json({
        messages: [error.message],
        cart: fallbackCart,
        nextAction: 'NONE',
        orderId: null,
        productSuggestions: [],
        aiState: req.body?.aiState || null
      });
    }

    throw error;
  }
}
