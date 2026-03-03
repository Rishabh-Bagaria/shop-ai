import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, ShoppingBag } from 'lucide-react';
import { z } from 'zod';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/features/auth/useAuth';
import { useCreateOrder } from '@/hooks/useOrders';
import { useCartStore } from '@/store/cartStore';

const checkoutSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email: z.string().trim().email('Invalid email address').max(255),
  address: z.string().trim().min(1, 'Address is required').max(500)
});

export default function CheckoutPage() {
  const { items, total, setItems } = useCartStore();
  const { user, refreshMe } = useAuth();
  const navigate = useNavigate();
  const createOrder = useCreateOrder();
  const cartTotal = total();
  const [form, setForm] = useState({
    name: '',
    email: '',
    address: ''
  });
  const [errors, setErrors] = useState({});
  const safeItems = items.filter((item) => item?.product?.id && item?.product?.title);

  useEffect(() => {
    if (!user) return;

    setForm((prev) => ({
      name: prev.name || user.name || '',
      email: prev.email || user.email || '',
      address: prev.address || user.address || ''
    }));
  }, [user]);

  if (safeItems.length === 0) {
    return (
      <div className="container py-20 text-center space-y-4">
        <ShoppingBag className="h-16 w-16 mx-auto text-muted-foreground/30" />
        <h2 className="text-2xl font-display font-bold">Your cart is empty</h2>
        <p className="text-muted-foreground">Add some products before checking out.</p>
        <Button asChild>
          <Link to="/">Browse Products</Link>
        </Button>
      </div>
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrors({});

    const result = checkoutSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors = {};
      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0]] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    try {
      const confirmation = await createOrder.mutateAsync({
        customer: {
          name: result.data.name,
          email: result.data.email,
          address: result.data.address
        }
      });
      setItems([]);
      refreshMe().catch(() => {
        // If refresh fails, the order is still complete.
      });
      navigate(`/order/${confirmation.orderId}`);
    } catch {
      toast.error('Failed to place order. Please try again.');
    }
  };

  return (
    <div className="container max-w-2xl py-8">
      <Button variant="ghost" size="sm" asChild className="mb-6">
        <Link to="/">
          <ArrowLeft className="mr-1.5 h-4 w-4" /> Continue Shopping
        </Link>
      </Button>

      <h1 className="text-3xl font-display font-bold mb-6">Checkout</h1>

      <div className="rounded-lg border border-border bg-card p-5 mb-6 space-y-3">
        <h2 className="font-display font-semibold text-lg">Order Summary</h2>
        {safeItems.map((item) => (
          <div key={item.product.id} className="flex justify-between text-sm">
            <span>
              {item.product.title} × {item.qty}
            </span>
            <span className="font-medium">₹{(item.product.price * item.qty).toLocaleString()}</span>
          </div>
        ))}
        <Separator />
        <div className="flex justify-between font-display font-bold text-lg">
          <span>Total</span>
          <span>₹{cartTotal.toLocaleString()}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Full Name</Label>
          <Input
            id="name"
            value={form.name}
            onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            placeholder="John Doe"
          />
          {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={form.email}
            onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
            placeholder="john@example.com"
          />
          {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="address">Shipping Address</Label>
          <Input
            id="address"
            value={form.address}
            onChange={(event) => setForm((prev) => ({ ...prev, address: event.target.value }))}
            placeholder="123 Main St, City, Country"
          />
          {errors.address && <p className="text-sm text-destructive">{errors.address}</p>}
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={createOrder.isPending}>
          {createOrder.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Placing Order...
            </>
          ) : (
            `Place Order — ₹${cartTotal.toLocaleString()}`
          )}
        </Button>
      </form>
    </div>
  );
}
