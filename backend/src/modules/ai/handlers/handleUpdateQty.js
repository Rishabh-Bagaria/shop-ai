import { createPendingState } from '../state/aiStateMachine.js';

export function handleUpdateQty({ parsed, updatedCart }) {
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
      messages: [`Multiple cart items match. Which item should I update?\n${options}`],
      nextAction: 'ASK_CLARIFY',
      updatedCart,
      aiState: createPendingState({
        intent: 'UPDATE_QTY',
        missing: ['productSelection'],
        data: {
          qty: parsed.qty,
          candidates: matches
        }
      }),
      productSuggestions: []
    };
  }

  const selected = matches[0];
  const qty = Number(parsed.qty);
  const idx = updatedCart.findIndex((entry) => entry.productId === selected.productId);

  if (qty <= 0) {
    updatedCart.splice(idx, 1);
    return {
      messages: [`Removed ${selected.title} from cart.`],
      updatedCart,
      aiState: null,
      productSuggestions: []
    };
  }

  updatedCart[idx].qty = qty;
  return {
    messages: [`Updated ${selected.title} quantity to ${qty}.`],
    updatedCart,
    aiState: null,
    productSuggestions: []
  };
}
