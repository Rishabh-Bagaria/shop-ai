import { searchProductsByQuery } from '../../../services/productService.js';
import { askProductClarification } from './handleClarification.js';

export async function handleAddToCart({ parsed, updatedCart }) {
  const matches = await searchProductsByQuery({
    query: parsed.query,
    category: parsed.category,
    maxPrice: parsed.maxPrice,
    limit: 8
  });

  if (!matches.length) {
    return {
      messages: [`No products found matching "${parsed.query}".`],
      updatedCart,
      aiState: null,
      productSuggestions: []
    };
  }

  if (matches.length > 1) {
    const clarify = askProductClarification('ADD_TO_CART', matches.slice(0, 4), {
      qty: parsed.qty || 1,
      query: parsed.query,
      maxPrice: parsed.maxPrice,
      category: parsed.category
    });

    return {
      ...clarify,
      updatedCart,
      productSuggestions: matches.slice(0, 8).map((product) => product.toJSON())
    };
  }

  const product = matches[0];
  const qty = parsed.qty || 1;
  const idx = updatedCart.findIndex((entry) => entry.productId === product.id);

  if (idx >= 0) {
    updatedCart[idx].qty += qty;
    return {
      messages: [`Updated ${product.title} quantity to ${updatedCart[idx].qty}.`],
      updatedCart,
      aiState: null,
      productSuggestions: []
    };
  }

  updatedCart.push({
    productId: product.id,
    title: product.title,
    price: Number(product.price),
    qty
  });

  return {
    messages: [`Added ${product.title} (₹${product.price}) × ${qty} to cart.`],
    updatedCart,
    aiState: null,
    productSuggestions: []
  };
}
