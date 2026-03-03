import {
  clearUserCart,
  getHydratedCart,
  removeUserCartItem,
  replaceUserCartItems,
  setUserCartItemQty
} from './cart.service.js';
import { validateProductIdParam, validateReplaceItemsPayload, validateSetQtyPayload } from './cart.schema.js';

export async function getMyCart(req, res) {
  const cart = await getHydratedCart(req.user.id);
  res.json(cart);
}

export async function putCartItems(req, res) {
  const payload = validateReplaceItemsPayload(req.body);
  const cart = await replaceUserCartItems(req.user.id, payload.items);
  res.json(cart);
}

export async function patchCartItem(req, res) {
  const productId = validateProductIdParam(req.params.productId);
  const payload = validateSetQtyPayload(req.body);
  const cart = await setUserCartItemQty(req.user.id, productId, payload.qty);
  res.json(cart);
}

export async function deleteCartItem(req, res) {
  const productId = validateProductIdParam(req.params.productId);
  const cart = await removeUserCartItem(req.user.id, productId);
  res.json(cart);
}

export async function deleteCart(req, res) {
  const cart = await clearUserCart(req.user.id);
  res.json(cart);
}
