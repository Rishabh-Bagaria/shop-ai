import { sequelize } from '../../models/index.js';
import {
  clearCartItems,
  findCartItemsByCartId,
  findProductsByIds,
  getOrCreateCartByUserId,
  removeCartItem,
  replaceCartItems,
  setCartItemQty
} from './cart.repository.js';

function badRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function notFound(message) {
  const error = new Error(message);
  error.status = 404;
  return error;
}

function normalizeItems(items) {
  const normalized = Array.isArray(items) ? items : [];
  const merged = new Map();

  for (const item of normalized) {
    const productId = String(item.productId || '').trim();
    const qty = Number(item.qty);
    if (!productId || !Number.isInteger(qty) || qty < 1) {
      continue;
    }

    const existing = merged.get(productId);
    if (existing) {
      existing.qty += qty;
      continue;
    }

    merged.set(productId, { productId, qty });
  }

  return [...merged.values()];
}

function toHydratedItem(cartItem) {
  return {
    product: {
      id: cartItem.product.id,
      title: cartItem.product.title,
      description: cartItem.product.description,
      category: cartItem.product.category,
      image_url: cartItem.product.image_url,
      created_at: cartItem.product.created_at,
      price: Number(cartItem.product.price)
    },
    qty: cartItem.qty
  };
}

function toAiCartEntry(item) {
  return {
    productId: item.product.id,
    title: item.product.title,
    price: Number(item.product.price),
    qty: item.qty
  };
}

export async function getOrCreateUserCart(userId, options = {}) {
  return getOrCreateCartByUserId(userId, options);
}

export async function getHydratedCart(userId, options = {}) {
  const cart = await getOrCreateCartByUserId(userId, options);

  const cartItems = await findCartItemsByCartId(cart.id, options);
  const validItems = cartItems.filter((item) => item.product);

  const droppedCount = cartItems.length - validItems.length;
  if (droppedCount > 0) {
    console.warn(`[cart] Dropped ${droppedCount} invalid cart item(s) for user ${userId}`);

    await replaceCartItems(
      cart.id,
      validItems.map((item) => ({ productId: item.product_id, qty: item.qty })),
      options
    );
  }

  const items = validItems.map(toHydratedItem);
  const total = items.reduce((sum, item) => sum + Number(item.product.price) * item.qty, 0);

  return {
    items,
    total
  };
}

export async function getAiCart(userId, options = {}) {
  const cart = await getHydratedCart(userId, options);
  return cart.items.map(toAiCartEntry);
}

export async function replaceUserCartItems(userId, items, options = {}) {
  const normalizedItems = normalizeItems(items);

  const existingProducts = await findProductsByIds(
    normalizedItems.map((item) => item.productId),
    options
  );

  const existingProductIds = new Set(existingProducts.map((product) => product.id));
  const missingProductId = normalizedItems.find((item) => !existingProductIds.has(item.productId))?.productId;
  if (missingProductId) {
    throw badRequest(`Product not found for id ${missingProductId}.`);
  }

  return sequelize.transaction(async (transaction) => {
    const txOptions = { ...options, transaction };
    const cart = await getOrCreateCartByUserId(userId, txOptions);

    await replaceCartItems(cart.id, normalizedItems, txOptions);

    return getHydratedCart(userId, txOptions);
  });
}

export async function setUserCartItemQty(userId, productId, qty, options = {}) {
  const existingProducts = await findProductsByIds([productId], options);
  if (!existingProducts.length) {
    throw notFound('Product not found.');
  }

  return sequelize.transaction(async (transaction) => {
    const txOptions = { ...options, transaction };
    const cart = await getOrCreateCartByUserId(userId, txOptions);

    if (qty <= 0) {
      await removeCartItem(cart.id, productId, txOptions);
      return getHydratedCart(userId, txOptions);
    }

    await setCartItemQty(cart.id, productId, qty, txOptions);
    return getHydratedCart(userId, txOptions);
  });
}

export async function removeUserCartItem(userId, productId, options = {}) {
  return sequelize.transaction(async (transaction) => {
    const txOptions = { ...options, transaction };
    const cart = await getOrCreateCartByUserId(userId, txOptions);
    await removeCartItem(cart.id, productId, txOptions);
    return getHydratedCart(userId, txOptions);
  });
}

export async function clearUserCart(userId, options = {}) {
  return sequelize.transaction(async (transaction) => {
    const txOptions = { ...options, transaction };
    const cart = await getOrCreateCartByUserId(userId, txOptions);
    await clearCartItems(cart.id, txOptions);
    return getHydratedCart(userId, txOptions);
  });
}
