import { Op } from 'sequelize';
import { Cart, CartItem, Product } from '../../models/index.js';

export function findCartByUserId(userId, options = {}) {
  return Cart.findOne({
    where: { user_id: userId },
    ...options
  });
}

export function createCartForUser(userId, options = {}) {
  return Cart.create(
    {
      user_id: userId
    },
    options
  );
}

export async function getOrCreateCartByUserId(userId, options = {}) {
  const existing = await findCartByUserId(userId, options);
  if (existing) {
    return existing;
  }

  return createCartForUser(userId, options);
}

export function findCartItemsByCartId(cartId, options = {}) {
  const includeProductRequired = Boolean(options.includeProductRequired);
  const queryOptions = { ...options };
  delete queryOptions.includeProductRequired;

  return CartItem.findAll({
    where: { cart_id: cartId },
    include: [
      {
        model: Product,
        as: 'product',
        required: includeProductRequired
      }
    ],
    order: [['created_at', 'ASC']],
    ...queryOptions
  });
}

export async function replaceCartItems(cartId, items, options = {}) {
  await CartItem.destroy({
    where: { cart_id: cartId },
    ...options
  });

  if (!items.length) {
    return;
  }

  await CartItem.bulkCreate(
    items.map((item) => ({
      cart_id: cartId,
      product_id: item.productId,
      qty: item.qty
    })),
    options
  );
}

export async function setCartItemQty(cartId, productId, qty, options = {}) {
  const existing = await CartItem.findOne({
    where: {
      cart_id: cartId,
      product_id: productId
    },
    ...options
  });

  if (existing) {
    await existing.update({ qty }, options);
    return existing;
  }

  return CartItem.create(
    {
      cart_id: cartId,
      product_id: productId,
      qty
    },
    options
  );
}

export function removeCartItem(cartId, productId, options = {}) {
  return CartItem.destroy({
    where: {
      cart_id: cartId,
      product_id: productId
    },
    ...options
  });
}

export function clearCartItems(cartId, options = {}) {
  return CartItem.destroy({
    where: { cart_id: cartId },
    ...options
  });
}

export function findProductsByIds(productIds, options = {}) {
  const uniqueIds = [...new Set(productIds.filter(Boolean))];
  if (!uniqueIds.length) {
    return Promise.resolve([]);
  }

  return Product.findAll({
    where: {
      id: {
        [Op.in]: uniqueIds
      }
    },
    attributes: ['id'],
    ...options
  });
}
