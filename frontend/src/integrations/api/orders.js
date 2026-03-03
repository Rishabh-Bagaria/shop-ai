import { apiClient } from './client';

export async function createOrder(input) {
  return apiClient.post('/api/orders', {
    customer: input.customer
  });
}

export async function fetchOrderById(id) {
  return apiClient.get(`/api/orders/${id}`);
}

export async function fetchOrderItemsByOrderId(id) {
  return apiClient.get(`/api/orders/${id}/items`);
}
