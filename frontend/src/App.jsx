import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppHeader } from "./components/AppHeader";
import { useCartSync } from "./features/cart/useCartSync";
import { RequireAuth } from "./features/auth/RequireAuth";
import AuthPage from "./features/auth/AuthPage";
import { useAuth, useAuthBootstrap } from "./features/auth/useAuth";
import Index from "./pages/Index";
import ProductDetailPage from "./pages/ProductDetailPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrderConfirmationPage from "./pages/OrderConfirmationPage";
import AiPage from "./pages/AiPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function AppShell() {
  useAuthBootstrap();
  const { user, isInitialized } = useAuth();
  useCartSync({ user, isInitialized });

  return (
    <>
      <AppHeader />
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route
          path="/checkout"
          element={
            <RequireAuth>
              <CheckoutPage />
            </RequireAuth>
          }
        />
        <Route
          path="/order/:id"
          element={
            <RequireAuth>
              <OrderConfirmationPage />
            </RequireAuth>
          }
        />
        <Route
          path="/ai"
          element={
            <RequireAuth>
              <AiPage />
            </RequireAuth>
          }
        />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
