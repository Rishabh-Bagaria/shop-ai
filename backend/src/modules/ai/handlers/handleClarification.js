import { createPendingState } from '../state/aiStateMachine.js';

export function askProductClarification(intent, candidates, extraData = {}) {
  const labels = candidates.map((product, index) => `${index + 1}. ${product.title} (₹${product.price})`).join('\n');
  return {
    messages: [
      `I found multiple matching products. Which one did you mean? Reply with number or name:\n${labels}`
    ],
    nextAction: 'ASK_CLARIFY',
    aiState: createPendingState({
      intent,
      missing: ['productSelection'],
      candidateProducts: candidates.map((product) => ({
        id: product.id,
        title: product.title,
        price: Number(product.price),
        category: product.category
      })),
      data: extraData
    })
  };
}

export function askForCheckoutDetails(customer = {}) {
  const missing = [];
  if (!customer.name) missing.push('name');
  if (!customer.email) missing.push('email');
  if (!customer.address) missing.push('address');

  return {
    messages: [
      'To complete checkout, please provide:\n- Name\n- Email\n- Address\n\nExample: Name John Email john@mail.com Address 123 Main St'
    ],
    nextAction: 'COLLECT_CUSTOMER_DETAILS',
    aiState: createPendingState({
      intent: 'CHECKOUT',
      missing,
      data: {
        customer
      }
    })
  };
}
