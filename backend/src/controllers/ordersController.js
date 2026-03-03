import { createOrderFromUserCart, getOrderByIdForUser, getOrderItemsByOrderIdForUser } from '../services/orderService.js';

export async function postOrder(req, res) {
  const result = await createOrderFromUserCart(req.body?.customer || {}, req.user.id);
  res.status(201).json(result);
}

export async function getOrder(req, res) {
  const order = await getOrderByIdForUser(req.params.id, req.user.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  return res.json(order);
}

export async function getOrderItems(req, res) {
  const items = await getOrderItemsByOrderIdForUser(req.params.id, req.user.id);
  if (!items) {
    return res.status(404).json({ error: 'Order not found' });
  }
  res.json(items);
}
