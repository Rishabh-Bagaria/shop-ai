import { Op, Product } from '../models/index.js';

function parseSort(sort) {
  switch (sort) {
    case 'price_asc':
      return [['price', 'ASC']];
    case 'price_desc':
      return [['price', 'DESC']];
    case 'newest':
    default:
      return [['created_at', 'DESC']];
  }
}

export async function listProducts(filters) {
  const page = Number(filters.page || 1);
  const pageSize = Number(filters.pageSize || 12);
  const offset = Math.max(page - 1, 0) * pageSize;

  const where = {};
  if (filters.q) where.title = { [Op.iLike]: `%${filters.q}%` };
  if (filters.category) where.category = filters.category;
  if (filters.minPrice != null || filters.maxPrice != null) {
    where.price = {};
    if (filters.minPrice != null) where.price[Op.gte] = Number(filters.minPrice);
    if (filters.maxPrice != null) where.price[Op.lte] = Number(filters.maxPrice);
  }

  const { rows, count } = await Product.findAndCountAll({
    where,
    order: parseSort(filters.sort),
    limit: pageSize,
    offset
  });

  return { products: rows, count };
}

export function getProductById(id) {
  return Product.findByPk(id);
}

export async function listCategories() {
  const categories = await Product.findAll({
    attributes: ['category'],
    group: ['category'],
    order: [['category', 'ASC']],
    raw: true
  });

  return categories.map((entry) => entry.category);
}

export function listLatestProducts(limit = 5) {
  return Product.findAll({
    order: [['created_at', 'DESC']],
    limit
  });
}

export async function listProductsByCategory(category, limit = 8) {
  if (!category) return [];
  return Product.findAll({
    where: {
      category: {
        [Op.iLike]: `%${String(category).trim()}%`
      }
    },
    order: [['created_at', 'DESC']],
    limit
  });
}

export function rankProductsByRelevance(products, queryTokens = []) {
  const tokens = queryTokens.map((token) => token.toLowerCase()).filter(Boolean);
  return [...products].sort((a, b) => {
    const aTitle = String(a.title || '').toLowerCase();
    const bTitle = String(b.title || '').toLowerCase();
    const aFull = tokens.length > 0 && aTitle.includes(tokens.join(' ')) ? 3 : 0;
    const bFull = tokens.length > 0 && bTitle.includes(tokens.join(' ')) ? 3 : 0;
    const aHits = tokens.reduce((acc, token) => acc + (aTitle.includes(token) ? 1 : 0), 0);
    const bHits = tokens.reduce((acc, token) => acc + (bTitle.includes(token) ? 1 : 0), 0);
    const aScore = aFull + aHits;
    const bScore = bFull + bHits;
    if (aScore !== bScore) return bScore - aScore;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
}

export async function searchProductsByQuery({ query, category, maxPrice, limit = 8 }) {
  const normalizedQuery = String(query || '').toLowerCase().trim();
  const tokens = normalizedQuery
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .map((token) => token.trim())
    .filter((token) => token.length >= 2);

  const where = {};
  if (category) {
    where.category = {
      [Op.iLike]: `%${String(category).trim()}%`
    };
  }
  if (maxPrice != null) {
    where.price = {
      [Op.lte]: Number(maxPrice)
    };
  }

  if (tokens.length > 0) {
    where[Op.or] = [
      ...tokens.map((token) => ({
        title: {
          [Op.iLike]: `%${token}%`
        }
      })),
      {
        title: {
          [Op.iLike]: `%${normalizedQuery}%`
        }
      }
    ];
  }

  const raw = await Product.findAll({
    where,
    order: [['created_at', 'DESC']],
    limit: Math.max(limit * 3, 24)
  });

  const ranked = rankProductsByRelevance(raw, tokens.length ? tokens : [normalizedQuery]);
  return ranked.slice(0, limit);
}

export async function getProductsByIds(ids) {
  if (!ids.length) return [];
  return Product.findAll({ where: { id: { [Op.in]: ids } } });
}

export async function findOneProductByQuery({ query, maxPrice, category }) {
  const normalizedQuery = (query || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .trim();
  const tokens = normalizedQuery
    .split(/[\s-]+/)
    .map((token) => token.trim())
    .filter((token) => token.length >= 3)
    .map((token) => (token.endsWith('s') ? token.slice(0, -1) : token));
  const where = {};

  if (tokens.length > 0) {
    where[Op.and] = tokens.map((token) => ({
      title: {
        [Op.iLike]: `%${token}%`
      }
    }));
  } else {
    where.title = {
      [Op.iLike]: `%${query}%`
    };
  }

  if (maxPrice) {
    where.price = { [Op.lte]: Number(maxPrice) };
  }

  if (category) {
    where.category = { [Op.iLike]: `%${category}%` };
  }

  return Product.findOne({ where, order: [['created_at', 'DESC']] });
}
