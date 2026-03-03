import { apiClient } from '@/integrations/api/client';

export function fetchMyCart() {
  return apiClient.get('/api/cart');
}

export function replaceMyCartItems(items) {
  return apiClient.put('/api/cart/items', { items });
}

export function updateMyCartItemQty(productId, qty) {
  return apiClient.patch(`/api/cart/items/${productId}`, { qty });
}

export function removeMyCartItem(productId) {
  return apiClient.delete(`/api/cart/items/${productId}`);
}

export function clearMyCart() {
  return apiClient.delete('/api/cart');
}
