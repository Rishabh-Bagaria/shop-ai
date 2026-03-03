import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCategories } from "@/hooks/useProducts";

export function ProductFilters({ filters, onChange, onReset }) {
  const { data: categories } = useCategories();

  const hasActiveFilters = Boolean(
    filters.q || filters.category || filters.minPrice || filters.maxPrice || filters.sort !== "newest"
  );

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search products..."
          value={filters.q ?? ""}
          onChange={(event) =>
            onChange({
              q: event.target.value || undefined,
              page: 1
            })
          }
          className="pl-9"
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <Select
          value={filters.category ?? "all"}
          onValueChange={(value) =>
            onChange({
              category: value === "all" ? undefined : value,
              page: 1
            })
          }
        >
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories?.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.sort ?? "newest"}
          onValueChange={(value) =>
            onChange({
              sort: value,
              page: 1
            })
          }
        >
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Sort" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest</SelectItem>
            <SelectItem value="price_asc">Price: Low - High</SelectItem>
            <SelectItem value="price_desc">Price: High - Low</SelectItem>
          </SelectContent>
        </Select>

        <Input
          type="number"
          placeholder="Min price"
          value={filters.minPrice ?? ""}
          onChange={(event) =>
            onChange({
              minPrice: event.target.value ? Number(event.target.value) : undefined,
              page: 1
            })
          }
          className="w-[120px]"
        />

        <Input
          type="number"
          placeholder="Max price"
          value={filters.maxPrice ?? ""}
          onChange={(event) =>
            onChange({
              maxPrice: event.target.value ? Number(event.target.value) : undefined,
              page: 1
            })
          }
          className="w-[120px]"
        />

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={onReset} className="gap-1">
            <X className="h-3.5 w-3.5" />
            Clear
          </Button>
        )}
      </div>
    </div>
  );
}
