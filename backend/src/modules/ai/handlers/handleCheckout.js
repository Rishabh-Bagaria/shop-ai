import { createOrderFromUserCart } from '../../../services/orderService.js';
import { askForCheckoutDetails } from './handleClarification.js';

export async function handleCheckout({ customer, updatedCart, userId }) {
  if (!customer?.name || !customer?.email || !customer?.address) {
    return {
      ...askForCheckoutDetails(customer),
      updatedCart,
      orderId: null,
      productSuggestions: []
    };
  }

  const confirmation = await createOrderFromUserCart(customer, userId);

  return {
    messages: [`Order placed successfully. Order ID: ${confirmation.orderId.slice(0, 8)}. Total: ₹${confirmation.total.toLocaleString()}.`],
    updatedCart: [],
    aiState: null,
    nextAction: 'NONE',
    orderId: confirmation.orderId,
    productSuggestions: []
  };
}
