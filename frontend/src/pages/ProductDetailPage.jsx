import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Loader2, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useProduct } from '@/hooks/useProducts';
import { useCartStore } from '@/store/cartStore';
import { toast } from 'sonner';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export default function ProductDetailPage() {
  const {
    id
  } = useParams();
  const {
    data: product,
    isLoading,
    error
  } = useProduct(id);
  const addItem = useCartStore(s => s.addItem);
  if (isLoading) {
    return /*#__PURE__*/_jsx("div", {
      className: "flex items-center justify-center min-h-[60vh]",
      children: /*#__PURE__*/_jsx(Loader2, {
        className: "h-8 w-8 animate-spin text-primary"
      })
    });
  }
  if (error || !product) {
    return /*#__PURE__*/_jsxs("div", {
      className: "container py-12 text-center space-y-4",
      children: [/*#__PURE__*/_jsx("p", {
        className: "text-destructive text-lg",
        children: "Product not found."
      }), /*#__PURE__*/_jsx(Button, {
        variant: "outline",
        asChild: true,
        children: /*#__PURE__*/_jsxs(Link, {
          to: "/",
          children: [/*#__PURE__*/_jsx(ArrowLeft, {
            className: "mr-2 h-4 w-4"
          }), " Back to Products"]
        })
      })]
    });
  }
  return /*#__PURE__*/_jsxs("div", {
    className: "container py-8",
    children: [/*#__PURE__*/_jsx(Button, {
      variant: "ghost",
      size: "sm",
      asChild: true,
      className: "mb-6",
      children: /*#__PURE__*/_jsxs(Link, {
        to: "/",
        children: [/*#__PURE__*/_jsx(ArrowLeft, {
          className: "mr-1.5 h-4 w-4"
        }), " Back"]
      })
    }), /*#__PURE__*/_jsxs("div", {
      className: "grid md:grid-cols-2 gap-10",
      children: [/*#__PURE__*/_jsx("div", {
        className: "aspect-square rounded-lg overflow-hidden bg-surface-sunken",
        children: /*#__PURE__*/_jsx("img", {
          src: product.image_url ?? '/placeholder.svg',
          alt: product.title,
          className: "h-full w-full object-cover"
        })
      }), /*#__PURE__*/_jsxs("div", {
        className: "space-y-5",
        children: [/*#__PURE__*/_jsxs("div", {
          children: [/*#__PURE__*/_jsx("p", {
            className: "text-sm font-medium uppercase tracking-wider text-muted-foreground",
            children: product.category
          }), /*#__PURE__*/_jsx("h1", {
            className: "text-3xl font-display font-bold mt-1",
            children: product.title
          })]
        }), /*#__PURE__*/_jsxs("p", {
          className: "text-2xl font-display font-bold text-primary",
          children: ["\u20B9", product.price.toLocaleString()]
        }), product.description && /*#__PURE__*/_jsx("p", {
          className: "text-muted-foreground leading-relaxed",
          children: product.description
        }), /*#__PURE__*/_jsxs(Button, {
          size: "lg",
          className: "gap-2",
          onClick: () => {
            addItem(product);
            toast.success(`${product.title} added to cart`);
          },
          children: [/*#__PURE__*/_jsx(ShoppingCart, {
            className: "h-4 w-4"
          }), "Add to Cart"]
        })]
      })]
    })]
  });
}