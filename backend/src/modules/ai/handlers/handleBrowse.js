import { listLatestProducts, listProductsByCategory, searchProductsByQuery } from '../../../services/productService.js';

const GROCERY_KEYWORDS = new Set(['grocery', 'groceries', 'items', 'products', 'food']);
const CATEGORY_KEYWORDS = [
  'vegetables',
  'fruits',
  'dairy',
  'grains_pulses',
  'spices_condiments',
  'oils_ghee',
  'bakery',
  'beverages',
  'snacks',
  'household_essentials'
];

export async function handleBrowse({ query }) {
  const lowered = String(query || '').toLowerCase();
  const tokens = lowered.split(/\s+/).filter(Boolean);

  const detectedCategory = CATEGORY_KEYWORDS.find((cat) => lowered.includes(cat) || lowered.includes(cat.replace('_', ' ')));

  let products = [];
  if (detectedCategory) {
    products = await listProductsByCategory(detectedCategory, 8);
  } else if (tokens.some((token) => GROCERY_KEYWORDS.has(token)) || tokens.length <= 2) {
    products = await listLatestProducts(8);
  } else {
    products = await searchProductsByQuery({ query: lowered, limit: 8 });
  }

  return {
    messages: [`Here are ${products.length} products you can choose from:`],
    nextAction: 'SHOW_PRODUCTS',
    productSuggestions: products.map((product) => product.toJSON())
  };
}
