import { apiClient } from './client';

export async function fetchProducts(filters) {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.category) params.set('category', filters.category);
  if (filters.minPrice != null) params.set('minPrice', String(filters.minPrice));
  if (filters.maxPrice != null) params.set('maxPrice', String(filters.maxPrice));
  if (filters.sort) params.set('sort', filters.sort);
  params.set('page', String(filters.page ?? 1));
  params.set('pageSize', String(filters.pageSize ?? 12));

  return apiClient.get(`/api/products?${params.toString()}`);
}

export async function fetchProductById(id) {
  return apiClient.get(`/api/products/${id}`);
}

export async function fetchCategories() {
  return apiClient.get('/api/categories');
}
