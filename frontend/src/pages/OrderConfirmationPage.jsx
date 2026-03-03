import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle, Loader2 } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { fetchOrderById, fetchOrderItemsByOrderId } from "@/integrations/api/orders";

export default function OrderConfirmationPage() {
  const { id } = useParams();

  const { data: order, isLoading } = useQuery({
    queryKey: ["order", id],
    queryFn: () => fetchOrderById(id),
    enabled: Boolean(id)
  });

  const { data: orderItems } = useQuery({
    queryKey: ["order-items", id],
    queryFn: () => fetchOrderItemsByOrderId(id),
    enabled: Boolean(id)
  });

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container space-y-4 py-20 text-center">
        <p className="text-destructive">Order not found.</p>
        <Button asChild variant="outline">
          <Link to="/">Back to Shop</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container max-w-lg animate-slide-up space-y-6 py-12 text-center">
      <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
        <CheckCircle className="h-8 w-8 text-success" />
      </div>

      <div>
        <h1 className="text-2xl font-display font-bold">Order Confirmed!</h1>
        <p className="mt-1 text-muted-foreground">
          Order ID: <code className="rounded bg-muted px-1.5 py-0.5 text-xs">{order.id.slice(0, 8)}</code>
        </p>
      </div>

      <div className="space-y-3 rounded-lg border border-border bg-card p-5 text-left">
        <h2 className="font-display font-semibold">Details</h2>

        <div className="space-y-1 text-sm">
          <p>
            <span className="text-muted-foreground">Name:</span> {order.customer_name}
          </p>
          <p>
            <span className="text-muted-foreground">Email:</span> {order.email}
          </p>
          <p>
            <span className="text-muted-foreground">Address:</span> {order.address}
          </p>
        </div>

        {orderItems && orderItems.length > 0 && (
          <>
            <Separator />
            <div className="space-y-2">
              {orderItems.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span>
                    {item.title_snapshot} × {item.qty}
                  </span>
                  <span className="font-medium">₹{(item.price_snapshot * item.qty).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </>
        )}

        <Separator />

        <div className="flex justify-between text-lg font-display font-bold">
          <span>Total</span>
          <span>₹{Number(order.total).toLocaleString()}</span>
        </div>
      </div>

      <Button asChild>
        <Link to="/">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Continue Shopping
        </Link>
      </Button>
    </div>
  );
}
