import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useCartStore } from '@/store/cartStore';

export function CartDrawer() {
  const { items, removeItem, updateQty, total } = useCartStore();
  const safeItems = items.filter((item) => item?.product?.id && item?.product?.title);
  const cartTotal = total();
  const itemCount = safeItems.reduce((sum, item) => sum + item.qty, 0);

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="relative gap-2">
          <ShoppingBag className="h-4 w-4" />
          Cart
          {itemCount > 0 && (
            <Badge className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center p-0 text-[10px]">
              {itemCount}
            </Badge>
          )}
        </Button>
      </SheetTrigger>

      <SheetContent className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="font-display">Your Cart ({itemCount})</SheetTitle>
        </SheetHeader>

        {safeItems.length === 0 ? (
          <div className="flex flex-1 items-center justify-center">
            <div className="space-y-2 text-center">
              <ShoppingBag className="mx-auto h-12 w-12 text-muted-foreground/40" />
              <p className="text-muted-foreground">Your cart is empty</p>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-4 overflow-y-auto py-4">
              {safeItems.map((item) => (
                <div key={item.product.id} className="flex gap-3 animate-slide-up">
                  <img
                    src={item.product.image_url ?? '/placeholder.svg'}
                    alt={item.product.title}
                    className="h-20 w-20 rounded-md bg-surface-sunken object-cover"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="line-clamp-2 text-sm font-medium leading-tight">{item.product.title}</p>
                    <p className="font-display text-sm font-bold">₹{Number(item.product.price).toLocaleString()}</p>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => {
                          updateQty(item.product.id, item.qty - 1).catch(() => {
                            // Ignore transient sync errors; next refresh rehydrates cart.
                          });
                        }}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-6 text-center text-sm font-medium">{item.qty}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => {
                          updateQty(item.product.id, item.qty + 1).catch(() => {
                            // Ignore transient sync errors; next refresh rehydrates cart.
                          });
                        }}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="ml-auto h-7 w-7 text-destructive"
                        onClick={() => {
                          removeItem(item.product.id).catch(() => {
                            // Ignore transient sync errors; next refresh rehydrates cart.
                          });
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <Separator />

            <div className="space-y-3 pt-4">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Total</span>
                <span className="font-display text-xl font-bold">₹{cartTotal.toLocaleString()}</span>
              </div>
              <Button asChild className="w-full" size="lg">
                <Link to="/checkout">Proceed to Checkout</Link>
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
