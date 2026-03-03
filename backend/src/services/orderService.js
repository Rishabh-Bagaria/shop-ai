import { Order, OrderItem, sequelize } from '../models/index.js';
import { getOrCreateCartByUserId, clearCartItems, findCartItemsByCartId } from '../modules/cart/cart.repository.js';
import { updateUserProfileById } from '../modules/users/user.repository.js';

function badRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function assertValidCustomer(customer) {
  if (!customer?.name || !customer?.email || !customer?.address) {
    throw badRequest('Please provide name, email, and address to complete checkout.');
  }
}

function calculateTotal(items) {
  return items.reduce((sum, item) => sum + Number(item.product.price) * item.qty, 0);
}

export async function createOrderFromUserCart(customer, userId) {
  assertValidCustomer(customer);

  return sequelize.transaction(async (transaction) => {
    const cart = await getOrCreateCartByUserId(userId, { transaction });
    const cartItems = await findCartItemsByCartId(cart.id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
      includeProductRequired: true
    });

    const validItems = cartItems.filter((item) => item.product);
    if (!validItems.length) {
      throw badRequest('Your cart is empty. Add items before checkout.');
    }

    const total = calculateTotal(validItems);

    const order = await Order.create(
      {
        customer_name: customer.name,
        email: customer.email,
        address: customer.address,
        total,
        user_id: userId
      },
      { transaction }
    );

    await OrderItem.bulkCreate(
      validItems.map((item) => ({
        order_id: order.id,
        product_id: item.product.id,
        title_snapshot: item.product.title,
        price_snapshot: item.product.price,
        qty: item.qty
      })),
      { transaction }
    );

    await updateUserProfileById(
      userId,
      {
        name: customer.name,
        email: customer.email,
        address: customer.address
      },
      { transaction }
    );

    await clearCartItems(cart.id, { transaction });

    return {
      orderId: order.id,
      total,
      items: validItems.map((item) => ({
        product: {
          id: item.product.id,
          title: item.product.title,
          price: Number(item.product.price),
          description: item.product.description,
          category: item.product.category,
          image_url: item.product.image_url,
          created_at: item.product.created_at
        },
        qty: item.qty
      })),
      customer
    };
  });
}

export function getOrderByIdForUser(id, userId) {
  return Order.findOne({
    where: {
      id,
      user_id: userId
    }
  });
}

export async function getOrderItemsByOrderIdForUser(orderId, userId) {
  const order = await getOrderByIdForUser(orderId, userId);
  if (!order) return null;

  return OrderItem.findAll({
    where: { order_id: orderId },
    order: [['id', 'ASC']]
  });
}
