import { Link } from 'react-router-dom';
import { Bot, Store } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/useAuth';
import { toast } from 'sonner';
import { CartDrawer } from './CartDrawer';

export function AppHeader() {
  const { user, signout, isLoading } = useAuth();

  const handleSignout = async () => {
    try {
      await signout();
      toast.success('Signed out');
    } catch {
      toast.error('Failed to sign out');
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="container flex h-14 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-lg font-display font-bold">
          <Store className="h-5 w-5 text-primary" />
          <span>ShopAI</span>
        </Link>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" asChild className="gap-1.5">
            <Link to="/ai">
              <Bot className="h-4 w-4 text-ai-accent" />
              AI Assistant
            </Link>
          </Button>

          {user ? (
            <>
              <span className="hidden text-sm text-muted-foreground sm:inline">@{user.username}</span>
              <Button variant="outline" size="sm" disabled={isLoading} onClick={handleSignout}>
                Sign Out
              </Button>
            </>
          ) : (
            <Button variant="outline" size="sm" asChild>
              <Link to="/auth">Sign In</Link>
            </Button>
          )}

          <CartDrawer />
        </div>
      </div>
    </header>
  );
}
