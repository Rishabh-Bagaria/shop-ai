import { createPendingState } from '../state/aiStateMachine.js';

export function handleRemoveFromCart({ parsed, updatedCart }) {
  const query = String(parsed.query || '').toLowerCase();
  const matches = updatedCart.filter((entry) => entry.title.toLowerCase().includes(query));

  if (!matches.length) {
    return {
      messages: [`"${parsed.query}" is not in your cart.`],
      updatedCart,
      aiState: null,
      productSuggestions: []
    };
  }

  if (matches.length > 1) {
    const options = matches.map((item, index) => `${index + 1}. ${item.title}`).join('\n');
    return {
      messages: [`Multiple cart items match. Which one should I remove?\n${options}`],
      nextAction: 'ASK_CLARIFY',
      updatedCart,
      aiState: createPendingState({
        intent: 'REMOVE_FROM_CART',
        missing: ['productSelection'],
        data: {
          candidates: matches
        }
      }),
      productSuggestions: []
    };
  }

  const selected = matches[0];
  const idx = updatedCart.findIndex((entry) => entry.productId === selected.productId);
  updatedCart.splice(idx, 1);

  return {
    messages: [`Removed ${selected.title} from cart.`],
    updatedCart,
    aiState: null,
    productSuggestions: []
  };
}
