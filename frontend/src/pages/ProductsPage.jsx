import { Loader2, PackageOpen } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { ProductCard } from "@/components/ProductCard";
import { ProductFilters } from "@/components/ProductFilters";
import { Button } from "@/components/ui/button";
import { PAGE_SIZE, useProducts } from "@/hooks/useProducts";

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = {
    q: searchParams.get("q") ?? undefined,
    category: searchParams.get("category") ?? undefined,
    minPrice: searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined,
    maxPrice: searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined,
    sort: searchParams.get("sort") ?? "newest",
    page: searchParams.get("page") ? Number(searchParams.get("page")) : 1
  };

  const { data, isLoading, error } = useProducts(filters);

  const updateFilters = (partial) => {
    const next = { ...filters, ...partial };
    const params = new URLSearchParams();

    if (next.q) params.set("q", next.q);
    if (next.category) params.set("category", next.category);
    if (next.minPrice) params.set("minPrice", String(next.minPrice));
    if (next.maxPrice) params.set("maxPrice", String(next.maxPrice));
    if (next.sort && next.sort !== "newest") params.set("sort", next.sort);
    if (next.page && next.page > 1) params.set("page", String(next.page));

    setSearchParams(params);
  };

  const resetFilters = () => setSearchParams({});
  const totalPages = data ? Math.ceil(data.count / PAGE_SIZE) : 0;

  return (
    <div className="container space-y-6 py-8">
      <div>
        <h1 className="text-3xl font-display font-bold">Products</h1>
        <p className="mt-1 text-muted-foreground">Browse our collection{data ? ` - ${data.count} items` : ""}</p>
      </div>

      <ProductFilters filters={filters} onChange={updateFilters} onReset={resetFilters} />

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : error ? (
        <div className="py-20 text-center">
          <p className="text-destructive">Failed to load products. Please try again.</p>
        </div>
      ) : data?.products.length === 0 ? (
        <div className="space-y-3 py-20 text-center">
          <PackageOpen className="mx-auto h-12 w-12 text-muted-foreground/40" />
          <p className="text-muted-foreground">No products found matching your filters.</p>
          <Button variant="outline" onClick={resetFilters}>
            Clear Filters
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {data?.products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={filters.page === 1}
                onClick={() => updateFilters({ page: (filters.page ?? 1) - 1 })}
              >
                Previous
              </Button>

              <span className="px-3 text-sm text-muted-foreground">
                Page {filters.page ?? 1} of {totalPages}
              </span>

              <Button
                variant="outline"
                size="sm"
                disabled={(filters.page ?? 1) >= totalPages}
                onClick={() => updateFilters({ page: (filters.page ?? 1) + 1 })}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
