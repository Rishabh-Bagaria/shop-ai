import { getProductById, listCategories, listProducts } from '../services/productService.js';

export async function getProducts(req, res) {
  const data = await listProducts(req.query);
  res.json(data);
}

export async function getProduct(req, res) {
  const product = await getProductById(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  return res.json(product);
}

export async function getCategories(req, res) {
  const categories = await listCategories();
  res.json(categories);
}
