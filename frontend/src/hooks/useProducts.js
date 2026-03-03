import { useQuery } from '@tanstack/react-query';
import { fetchCategories, fetchProductById, fetchProducts } from '@/integrations/api/products';
const PAGE_SIZE = 12;
export function useProducts(filters) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: () => fetchProducts({ ...filters, pageSize: PAGE_SIZE })
  });
}
export function useProduct(id) {
  return useQuery({
    queryKey: ['product', id],
    queryFn: () => fetchProductById(id),
    enabled: !!id
  });
}
export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories
  });
}
export { PAGE_SIZE };
