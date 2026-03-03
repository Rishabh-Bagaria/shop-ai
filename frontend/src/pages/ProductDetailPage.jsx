import { ArrowLeft, Loader2, ShoppingCart } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useProduct } from "@/hooks/useProducts";
import { useCartStore } from "@/store/cartStore";

export default function ProductDetailPage() {
  const { id } = useParams();
  const { data: product, isLoading, error } = useProduct(id);
  const addItem = useCartStore((state) => state.addItem);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container space-y-4 py-12 text-center">
        <p className="text-lg text-destructive">Product not found.</p>
        <Button variant="outline" asChild>
          <Link to="/">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Products
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <Button variant="ghost" size="sm" asChild className="mb-6">
        <Link to="/">
          <ArrowLeft className="mr-1.5 h-4 w-4" /> Back
        </Link>
      </Button>

      <div className="grid gap-10 md:grid-cols-2">
        <div className="aspect-square overflow-hidden rounded-lg bg-surface-sunken">
          <img src={product.image_url ?? "/placeholder.svg"} alt={product.title} className="h-full w-full object-cover" />
        </div>

        <div className="space-y-5">
          <div>
            <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground">{product.category}</p>
            <h1 className="mt-1 text-3xl font-display font-bold">{product.title}</h1>
          </div>

          <p className="text-2xl font-display font-bold text-primary">₹{product.price.toLocaleString()}</p>

          {product.description && <p className="leading-relaxed text-muted-foreground">{product.description}</p>}

          <Button
            size="lg"
            className="gap-2"
            onClick={() => {
              addItem(product);
              toast.success(`${product.title} added to cart`);
            }}
          >
            <ShoppingCart className="h-4 w-4" />
            Add to Cart
          </Button>
        </div>
      </div>
    </div>
  );
}
