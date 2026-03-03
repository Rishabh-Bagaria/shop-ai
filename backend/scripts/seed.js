import bcrypt from 'bcryptjs';
import { Cart, CartItem, Order, OrderItem, Product, User, sequelize } from '../src/models/index.js';

const DEV_TEST_PASSWORD = 'Test@12345';
const EXPECTED_USER_COUNT = 3;
const EXPECTED_CATEGORY_COUNT = 10;
const EXPECTED_PRODUCTS_PER_CATEGORY = 12;
const EXPECTED_PRODUCT_COUNT = EXPECTED_CATEGORY_COUNT * EXPECTED_PRODUCTS_PER_CATEGORY;

const CATEGORY_ITEMS = {
  vegetables: [
    ['Tomato', '1kg'],
    ['Potato', '2kg'],
    ['Onion', '1kg'],
    ['Carrot', '500g'],
    ['Cucumber', '500g'],
    ['Spinach', '250g bunch'],
    ['Cauliflower', '1pc'],
    ['Cabbage', '1pc'],
    ['Green Beans', '500g'],
    ['Brinjal', '500g'],
    ['Capsicum', '500g'],
    ['Broccoli', '300g']
  ],
  fruits: [
    ['Banana', '12pc'],
    ['Apple', '1kg'],
    ['Orange', '1kg'],
    ['Mango', '1kg'],
    ['Papaya', '1pc'],
    ['Pomegranate', '500g'],
    ['Pineapple', '1pc'],
    ['Grapes', '500g'],
    ['Watermelon', '1pc'],
    ['Kiwi', '4pc'],
    ['Pear', '500g'],
    ['Guava', '1kg']
  ],
  dairy: [
    ['Cow Milk', '1L'],
    ['Toned Milk', '500ml'],
    ['Curd', '400g'],
    ['Paneer', '200g'],
    ['Butter', '100g'],
    ['Cheese Slices', '200g'],
    ['Ghee', '500ml'],
    ['Greek Yogurt', '150g'],
    ['Buttermilk', '1L'],
    ['Cream', '200ml'],
    ['Flavored Yogurt', '100g'],
    ['Lassi', '200ml']
  ],
  grains_pulses: [
    ['Basmati Rice', '5kg'],
    ['Sona Masoori Rice', '5kg'],
    ['Wheat Flour', '5kg'],
    ['Multigrain Flour', '2kg'],
    ['Toor Dal', '1kg'],
    ['Moong Dal', '1kg'],
    ['Masoor Dal', '1kg'],
    ['Chana Dal', '1kg'],
    ['Rajma', '1kg'],
    ['Kabuli Chana', '1kg'],
    ['Poha', '1kg'],
    ['Suji', '1kg']
  ],
  spices_condiments: [
    ['Turmeric Powder', '200g'],
    ['Red Chili Powder', '200g'],
    ['Coriander Powder', '200g'],
    ['Cumin Seeds', '100g'],
    ['Mustard Seeds', '100g'],
    ['Garam Masala', '100g'],
    ['Black Pepper', '100g'],
    ['Rock Salt', '1kg'],
    ['Tomato Ketchup', '500g'],
    ['Soy Sauce', '200ml'],
    ['Green Chutney', '200g'],
    ['Vinegar', '500ml']
  ],
  oils_ghee: [
    ['Sunflower Oil', '1L'],
    ['Mustard Oil', '1L'],
    ['Groundnut Oil', '1L'],
    ['Rice Bran Oil', '1L'],
    ['Coconut Oil', '500ml'],
    ['Olive Oil', '500ml'],
    ['Desi Ghee', '1L'],
    ['Vanaspati', '1kg'],
    ['Sesame Oil', '500ml'],
    ['Avocado Oil', '250ml'],
    ['Flaxseed Oil', '250ml'],
    ['Canola Oil', '1L']
  ],
  bakery: [
    ['Brown Bread', '400g'],
    ['White Bread', '400g'],
    ['Whole Wheat Bread', '400g'],
    ['Burger Buns', '6pc'],
    ['Hot Dog Buns', '6pc'],
    ['Croissant', '4pc'],
    ['Muffin', '4pc'],
    ['Rusk', '500g'],
    ['Khari Biscuit', '300g'],
    ['Tea Cake', '300g'],
    ['Garlic Bread', '250g'],
    ['Pizza Base', '2pc']
  ],
  beverages: [
    ['Mineral Water', '2L'],
    ['Sparkling Water', '750ml'],
    ['Orange Juice', '1L'],
    ['Apple Juice', '1L'],
    ['Mango Drink', '1L'],
    ['Lemon Soda', '750ml'],
    ['Cola Soft Drink', '2L'],
    ['Green Tea Bags', '25pc'],
    ['Black Tea', '500g'],
    ['Instant Coffee', '100g'],
    ['Cold Coffee', '250ml'],
    ['Energy Drink', '250ml']
  ],
  snacks: [
    ['Potato Chips', '100g'],
    ['Tortilla Chips', '150g'],
    ['Masala Peanuts', '200g'],
    ['Roasted Chana', '200g'],
    ['Nachos', '150g'],
    ['Popcorn', '100g'],
    ['Bhujia', '200g'],
    ['Khakhra', '200g'],
    ['Namkeen Mix', '250g'],
    ['Cookies', '300g'],
    ['Granola Bar', '6pc'],
    ['Trail Mix', '250g']
  ],
  household_essentials: [
    ['Dishwash Liquid', '500ml'],
    ['Laundry Detergent', '2kg'],
    ['Floor Cleaner', '1L'],
    ['Toilet Cleaner', '1L'],
    ['Hand Wash', '500ml'],
    ['Shampoo', '650ml'],
    ['Bath Soap', '4pc'],
    ['Toothpaste', '200g'],
    ['Tissues', '200 pull'],
    ['Aluminum Foil', '20m'],
    ['Garbage Bags', '30pc'],
    ['Mosquito Repellent', '45ml']
  ]
};

const CATEGORY_PRICE_RANGES = {
  vegetables: [20, 140],
  fruits: [40, 220],
  dairy: [25, 360],
  grains_pulses: [60, 650],
  spices_condiments: [30, 280],
  oils_ghee: [120, 900],
  bakery: [30, 260],
  beverages: [20, 320],
  snacks: [20, 300],
  household_essentials: [45, 650]
};

function stableHash(value) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function deterministicPrice(category, title, unit) {
  const [min, max] = CATEGORY_PRICE_RANGES[category];
  const hash = stableHash(`${category}:${title}:${unit}`);
  const span = max - min;
  const raw = min + (hash % (span + 1));

  // raw is integer-ish; keep two decimals for currency formatting
  return Number(raw.toFixed(2));
}

/**
 * Build a deterministic image URL for a product.
 * Uses picsum.photos seeded endpoint so the same (category,title) pair
 * will map to the same image every run.
 *
 * Example result:
 *  https://picsum.photos/seed/vegetables-Tomato%201kg/600/400
 *
 * You can change the size (600/400) if you'd like smaller/larger images.
 */
function buildImageUrl(category, title, unit) {
  const seed = `${category}-${title}-${unit}`;
  // encodeURIComponent to make it safe for URL
  const encoded = encodeURIComponent(seed);
  return `https://picsum.photos/seed/${encoded}/600/400`;
}

function buildTestUsers(passwordHash) {
  return [
    {
      username: 'store_admin',
      password_hash: passwordHash,
      name: 'Store Admin',
      email: 'store_admin@grocerymart.test',
      address: '12 Lake Market Road, Kolkata'
    },
    {
      username: 'staff_01',
      password_hash: passwordHash,
      name: 'Grocery Staff 01',
      email: 'staff_01@grocerymart.test',
      address: '45 Prince Anwar Shah Road, Kolkata'
    },
    {
      username: 'staff_02',
      password_hash: passwordHash,
      name: 'Grocery Staff 02',
      email: 'staff_02@grocerymart.test',
      address: '77 Salt Lake Sector 1, Kolkata'
    }
  ];
}

function buildSeedProducts() {
  const products = [];

  for (const [category, items] of Object.entries(CATEGORY_ITEMS)) {
    for (const [title, unit] of items) {
      products.push({
        title: `${title} ${unit}`,
        description: `Fresh ${title.toLowerCase()} pack (${unit}) from GroceryMart.`,
        price: deterministicPrice(category, title, unit),
        category,
        image_url: buildImageUrl(category, title, unit)
      });
    }
  }

  if (products.length !== EXPECTED_PRODUCT_COUNT) {
    throw new Error(`Seed product generation mismatch: expected ${EXPECTED_PRODUCT_COUNT}, got ${products.length}`);
  }

  return products;
}

async function resetDatabase(transaction) {
  await OrderItem.destroy({
    where: {},
    truncate: true,
    cascade: true,
    restartIdentity: true,
    transaction
  });

  await Order.destroy({
    where: {},
    truncate: true,
    cascade: true,
    restartIdentity: true,
    transaction
  });

  await CartItem.destroy({
    where: {},
    truncate: true,
    cascade: true,
    restartIdentity: true,
    transaction
  });

  await Cart.destroy({
    where: {},
    truncate: true,
    cascade: true,
    restartIdentity: true,
    transaction
  });

  await User.destroy({
    where: {},
    truncate: true,
    cascade: true,
    restartIdentity: true,
    transaction
  });

  await Product.destroy({
    where: {},
    truncate: true,
    cascade: true,
    restartIdentity: true,
    transaction
  });
}

async function seedUsers(transaction) {
  const passwordHash = await bcrypt.hash(DEV_TEST_PASSWORD, 12);
  const users = buildTestUsers(passwordHash);

  if (users.length !== EXPECTED_USER_COUNT) {
    throw new Error(`Seed user generation mismatch: expected ${EXPECTED_USER_COUNT}, got ${users.length}`);
  }

  await User.bulkCreate(users, { transaction });
  return users;
}

async function seedProducts(transaction) {
  const products = buildSeedProducts();
  await Product.bulkCreate(products, { transaction });
  return products;
}

function getCategoryDistribution(products) {
  const distribution = {};
  for (const product of products) {
    distribution[product.category] = (distribution[product.category] || 0) + 1;
  }
  return Object.entries(distribution)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([category, count]) => ({ category, count }));
}

function printSeedSummary({ users, products }) {
  const distribution = getCategoryDistribution(products);

  console.log('\nSeed complete');
  console.log(`Users inserted: ${users.length}`);
  console.log(`Products inserted: ${products.length}`);
  console.log(`Categories: ${distribution.length}`);

  console.log('\nCategory distribution');
  console.table(distribution);

  console.log('Dev login credentials');
  console.log(`Password (all users): ${DEV_TEST_PASSWORD}`);
  users.forEach((user) => {
    console.log(`- ${user.username} (${user.email})`);
  });
  console.log('Use these credentials only for local development/testing.\n');
}

async function seed() {
  try {
    await sequelize.authenticate();

    const result = await sequelize.transaction(async (transaction) => {
      await resetDatabase(transaction);
      const users = await seedUsers(transaction);
      const products = await seedProducts(transaction);

      return { users, products };
    });

    printSeedSummary(result);
  } finally {
    await sequelize.close();
  }
}

seed().catch((error) => {
  console.error('Seed failed', error);
  process.exit(1);
});
