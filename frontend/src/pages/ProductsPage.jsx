import { useSearchParams } from 'react-router-dom';
import { Loader2, PackageOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/ProductCard';
import { ProductFilters } from '@/components/ProductFilters';
import { useProducts, PAGE_SIZE } from '@/hooks/useProducts';
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = {
    q: searchParams.get('q') ?? undefined,
    category: searchParams.get('category') ?? undefined,
    minPrice: searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined,
    maxPrice: searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined,
    sort: searchParams.get('sort') ?? 'newest',
    page: searchParams.get('page') ? Number(searchParams.get('page')) : 1
  };
  const {
    data,
    isLoading,
    error
  } = useProducts(filters);
  const updateFilters = partial => {
    const next = {
      ...filters,
      ...partial
    };
    const params = new URLSearchParams();
    if (next.q) params.set('q', next.q);
    if (next.category) params.set('category', next.category);
    if (next.minPrice) params.set('minPrice', String(next.minPrice));
    if (next.maxPrice) params.set('maxPrice', String(next.maxPrice));
    if (next.sort && next.sort !== 'newest') params.set('sort', next.sort);
    if (next.page && next.page > 1) params.set('page', String(next.page));
    setSearchParams(params);
  };
  const resetFilters = () => setSearchParams({});
  const totalPages = data ? Math.ceil(data.count / PAGE_SIZE) : 0;
  return /*#__PURE__*/_jsxs("div", {
    className: "container py-8 space-y-6",
    children: [/*#__PURE__*/_jsxs("div", {
      children: [/*#__PURE__*/_jsx("h1", {
        className: "text-3xl font-display font-bold",
        children: "Products"
      }), /*#__PURE__*/_jsxs("p", {
        className: "text-muted-foreground mt-1",
        children: ["Browse our collection", data ? ` — ${data.count} items` : '']
      })]
    }), /*#__PURE__*/_jsx(ProductFilters, {
      filters: filters,
      onChange: updateFilters,
      onReset: resetFilters
    }), isLoading ? /*#__PURE__*/_jsx("div", {
      className: "flex items-center justify-center py-20",
      children: /*#__PURE__*/_jsx(Loader2, {
        className: "h-8 w-8 animate-spin text-primary"
      })
    }) : error ? /*#__PURE__*/_jsx("div", {
      className: "text-center py-20",
      children: /*#__PURE__*/_jsx("p", {
        className: "text-destructive",
        children: "Failed to load products. Please try again."
      })
    }) : data?.products.length === 0 ? /*#__PURE__*/_jsxs("div", {
      className: "text-center py-20 space-y-3",
      children: [/*#__PURE__*/_jsx(PackageOpen, {
        className: "h-12 w-12 mx-auto text-muted-foreground/40"
      }), /*#__PURE__*/_jsx("p", {
        className: "text-muted-foreground",
        children: "No products found matching your filters."
      }), /*#__PURE__*/_jsx(Button, {
        variant: "outline",
        onClick: resetFilters,
        children: "Clear Filters"
      })]
    }) : /*#__PURE__*/_jsxs(_Fragment, {
      children: [/*#__PURE__*/_jsx("div", {
        className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5",
        children: data?.products.map(product => /*#__PURE__*/_jsx(ProductCard, {
          product: product
        }, product.id))
      }), totalPages > 1 && /*#__PURE__*/_jsxs("div", {
        className: "flex items-center justify-center gap-2 pt-4",
        children: [/*#__PURE__*/_jsx(Button, {
          variant: "outline",
          size: "sm",
          disabled: filters.page === 1,
          onClick: () => updateFilters({
            page: (filters.page ?? 1) - 1
          }),
          children: "Previous"
        }), /*#__PURE__*/_jsxs("span", {
          className: "text-sm text-muted-foreground px-3",
          children: ["Page ", filters.page ?? 1, " of ", totalPages]
        }), /*#__PURE__*/_jsx(Button, {
          variant: "outline",
          size: "sm",
          disabled: (filters.page ?? 1) >= totalPages,
          onClick: () => updateFilters({
            page: (filters.page ?? 1) + 1
          }),
          children: "Next"
        })]
      })]
    })]
  });
}