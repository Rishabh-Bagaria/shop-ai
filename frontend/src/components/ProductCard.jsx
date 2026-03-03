import { ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useCartStore } from '@/store/cartStore';

export function ProductCard({ product }) {
  const addItem = useCartStore((state) => state.addItem);

  const handleAdd = async (event) => {
    event.preventDefault();
    event.stopPropagation();

    try {
      await addItem(product);
      toast.success(`${product.title} added to cart`);
    } catch {
      toast.error('Failed to update cart');
    }
  };

  return (
    <Link
      to={`/products/${product.id}`}
      className="group block overflow-hidden rounded-lg border border-border bg-card transition-all hover:-translate-y-0.5 hover:shadow-md animate-fade-in"
    >
      <div className="aspect-square overflow-hidden bg-surface-sunken">
        <img
          src={product.image_url ?? '/placeholder.svg'}
          alt={product.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
      </div>

      <div className="space-y-2 p-4">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{product.category}</p>
        <h3 className="line-clamp-2 font-display font-semibold leading-tight text-card-foreground">{product.title}</h3>

        <div className="flex items-center justify-between pt-1">
          <span className="font-display text-lg font-bold text-foreground">₹{product.price.toLocaleString()}</span>
          <Button size="sm" onClick={handleAdd} className="gap-1.5">
            <ShoppingCart className="h-3.5 w-3.5" />
            Add
          </Button>
        </div>
      </div>
    </Link>
  );
}
