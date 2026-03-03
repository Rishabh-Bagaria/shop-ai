import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle, Loader2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { fetchOrderById, fetchOrderItemsByOrderId } from '@/integrations/api/orders';
import { Separator } from '@/components/ui/separator';
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
export default function OrderConfirmationPage() {
  const {
    id
  } = useParams();
  const {
    data: order,
    isLoading
  } = useQuery({
    queryKey: ['order', id],
    queryFn: () => fetchOrderById(id),
    enabled: !!id
  });
  const {
    data: orderItems
  } = useQuery({
    queryKey: ['order-items', id],
    queryFn: () => fetchOrderItemsByOrderId(id),
    enabled: !!id
  });
  if (isLoading) {
    return /*#__PURE__*/_jsx("div", {
      className: "flex items-center justify-center min-h-[60vh]",
      children: /*#__PURE__*/_jsx(Loader2, {
        className: "h-8 w-8 animate-spin text-primary"
      })
    });
  }
  if (!order) {
    return /*#__PURE__*/_jsxs("div", {
      className: "container py-20 text-center space-y-4",
      children: [/*#__PURE__*/_jsx("p", {
        className: "text-destructive",
        children: "Order not found."
      }), /*#__PURE__*/_jsx(Button, {
        asChild: true,
        variant: "outline",
        children: /*#__PURE__*/_jsx(Link, {
          to: "/",
          children: "Back to Shop"
        })
      })]
    });
  }
  return /*#__PURE__*/_jsxs("div", {
    className: "container max-w-lg py-12 text-center space-y-6 animate-slide-up",
    children: [/*#__PURE__*/_jsx("div", {
      className: "inline-flex h-16 w-16 items-center justify-center rounded-full bg-success/10 mx-auto",
      children: /*#__PURE__*/_jsx(CheckCircle, {
        className: "h-8 w-8 text-success"
      })
    }), /*#__PURE__*/_jsxs("div", {
      children: [/*#__PURE__*/_jsx("h1", {
        className: "text-2xl font-display font-bold",
        children: "Order Confirmed!"
      }), /*#__PURE__*/_jsxs("p", {
        className: "text-muted-foreground mt-1",
        children: ["Order ID: ", /*#__PURE__*/_jsx("code", {
          className: "text-xs bg-muted px-1.5 py-0.5 rounded",
          children: order.id.slice(0, 8)
        })]
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "rounded-lg border border-border bg-card p-5 text-left space-y-3",
      children: [/*#__PURE__*/_jsx("h2", {
        className: "font-display font-semibold",
        children: "Details"
      }), /*#__PURE__*/_jsxs("div", {
        className: "text-sm space-y-1",
        children: [/*#__PURE__*/_jsxs("p", {
          children: [/*#__PURE__*/_jsx("span", {
            className: "text-muted-foreground",
            children: "Name:"
          }), " ", order.customer_name]
        }), /*#__PURE__*/_jsxs("p", {
          children: [/*#__PURE__*/_jsx("span", {
            className: "text-muted-foreground",
            children: "Email:"
          }), " ", order.email]
        }), /*#__PURE__*/_jsxs("p", {
          children: [/*#__PURE__*/_jsx("span", {
            className: "text-muted-foreground",
            children: "Address:"
          }), " ", order.address]
        })]
      }), orderItems && orderItems.length > 0 && /*#__PURE__*/_jsxs(_Fragment, {
        children: [/*#__PURE__*/_jsx(Separator, {}), /*#__PURE__*/_jsx("div", {
          className: "space-y-2",
          children: orderItems.map(item => /*#__PURE__*/_jsxs("div", {
            className: "flex justify-between text-sm",
            children: [/*#__PURE__*/_jsxs("span", {
              children: [item.title_snapshot, " \xD7 ", item.qty]
            }), /*#__PURE__*/_jsxs("span", {
              className: "font-medium",
              children: ["\u20B9", (item.price_snapshot * item.qty).toLocaleString()]
            })]
          }, item.id))
        })]
      }), /*#__PURE__*/_jsx(Separator, {}), /*#__PURE__*/_jsxs("div", {
        className: "flex justify-between font-display font-bold text-lg",
        children: [/*#__PURE__*/_jsx("span", {
          children: "Total"
        }), /*#__PURE__*/_jsxs("span", {
          children: ["\u20B9", Number(order.total).toLocaleString()]
        })]
      })]
    }), /*#__PURE__*/_jsx(Button, {
      asChild: true,
      children: /*#__PURE__*/_jsxs(Link, {
        to: "/",
        children: [/*#__PURE__*/_jsx(ArrowLeft, {
          className: "mr-2 h-4 w-4"
        }), "Continue Shopping"]
      })
    })]
  });
}
