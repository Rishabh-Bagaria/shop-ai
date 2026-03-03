import { Op } from 'sequelize';
import { sequelize } from '../config/db.js';
import { defineUser } from '../modules/users/user.model.js';
import { defineCart } from '../modules/cart/cart.model.js';
import { defineCartItem } from '../modules/cart/cartItem.model.js';
import { defineProduct } from './product.js';
import { defineOrder } from './order.js';
import { defineOrderItem } from './orderItem.js';

export const User = defineUser(sequelize);
export const Cart = defineCart(sequelize);
export const CartItem = defineCartItem(sequelize);
export const Product = defineProduct(sequelize);
export const Order = defineOrder(sequelize);
export const OrderItem = defineOrderItem(sequelize);

User.hasOne(Cart, { foreignKey: 'user_id', as: 'cart' });
Cart.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Cart.hasMany(CartItem, { foreignKey: 'cart_id', as: 'items' });
CartItem.belongsTo(Cart, { foreignKey: 'cart_id', as: 'cart' });
Product.hasMany(CartItem, { foreignKey: 'product_id', as: 'cartItems' });
CartItem.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

User.hasMany(Order, { foreignKey: 'user_id', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Order.hasMany(OrderItem, { foreignKey: 'order_id', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });
Product.hasMany(OrderItem, { foreignKey: 'product_id', as: 'orderItems' });
OrderItem.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

export { Op, sequelize };
