import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCategories } from '@/hooks/useProducts';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function ProductFilters({
  filters,
  onChange,
  onReset
}) {
  const {
    data: categories
  } = useCategories();
  const hasActiveFilters = !!(filters.q || filters.category || filters.minPrice || filters.maxPrice || filters.sort !== 'newest');
  return /*#__PURE__*/_jsxs("div", {
    className: "space-y-4",
    children: [/*#__PURE__*/_jsxs("div", {
      className: "relative",
      children: [/*#__PURE__*/_jsx(Search, {
        className: "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
      }), /*#__PURE__*/_jsx(Input, {
        placeholder: "Search products...",
        value: filters.q ?? '',
        onChange: e => onChange({
          q: e.target.value || undefined,
          page: 1
        }),
        className: "pl-9"
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "flex flex-wrap gap-3",
      children: [/*#__PURE__*/_jsxs(Select, {
        value: filters.category ?? 'all',
        onValueChange: v => onChange({
          category: v === 'all' ? undefined : v,
          page: 1
        }),
        children: [/*#__PURE__*/_jsx(SelectTrigger, {
          className: "w-[160px]",
          children: /*#__PURE__*/_jsx(SelectValue, {
            placeholder: "Category"
          })
        }), /*#__PURE__*/_jsxs(SelectContent, {
          children: [/*#__PURE__*/_jsx(SelectItem, {
            value: "all",
            children: "All Categories"
          }), categories?.map(c => /*#__PURE__*/_jsx(SelectItem, {
            value: c,
            children: c
          }, c))]
        })]
      }), /*#__PURE__*/_jsxs(Select, {
        value: filters.sort ?? 'newest',
        onValueChange: v => onChange({
          sort: v,
          page: 1
        }),
        children: [/*#__PURE__*/_jsx(SelectTrigger, {
          className: "w-[160px]",
          children: /*#__PURE__*/_jsx(SelectValue, {
            placeholder: "Sort"
          })
        }), /*#__PURE__*/_jsxs(SelectContent, {
          children: [/*#__PURE__*/_jsx(SelectItem, {
            value: "newest",
            children: "Newest"
          }), /*#__PURE__*/_jsx(SelectItem, {
            value: "price_asc",
            children: "Price: Low \u2192 High"
          }), /*#__PURE__*/_jsx(SelectItem, {
            value: "price_desc",
            children: "Price: High \u2192 Low"
          })]
        })]
      }), /*#__PURE__*/_jsx(Input, {
        type: "number",
        placeholder: "Min price",
        value: filters.minPrice ?? '',
        onChange: e => onChange({
          minPrice: e.target.value ? Number(e.target.value) : undefined,
          page: 1
        }),
        className: "w-[120px]"
      }), /*#__PURE__*/_jsx(Input, {
        type: "number",
        placeholder: "Max price",
        value: filters.maxPrice ?? '',
        onChange: e => onChange({
          maxPrice: e.target.value ? Number(e.target.value) : undefined,
          page: 1
        }),
        className: "w-[120px]"
      }), hasActiveFilters && /*#__PURE__*/_jsxs(Button, {
        variant: "ghost",
        size: "sm",
        onClick: onReset,
        className: "gap-1",
        children: [/*#__PURE__*/_jsx(X, {
          className: "h-3.5 w-3.5"
        }), "Clear"]
      })]
    })]
  });
}