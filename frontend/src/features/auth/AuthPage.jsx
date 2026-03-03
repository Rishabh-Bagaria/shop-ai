import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AuthFormSignin } from '@/components/auth/AuthFormSignin';
import { AuthFormSignup } from '@/components/auth/AuthFormSignup';
import { Button } from '@/components/ui/button';
import { useAuth } from './useAuth';

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isLoading, signin, signup } = useAuth();
  const [mode, setMode] = useState('signin');

  const redirectPath = useMemo(() => searchParams.get('redirect') || '/', [searchParams]);

  useEffect(() => {
    if (user) {
      navigate(redirectPath, { replace: true });
    }
  }, [navigate, redirectPath, user]);

  const handleSignin = async (payload) => {
    await signin(payload);
    navigate(redirectPath, { replace: true });
  };

  const handleSignup = async (payload) => {
    await signup(payload);
    navigate(redirectPath, { replace: true });
  };

  return (
    <div className="container flex min-h-[calc(100vh-3.5rem)] items-center justify-center py-8">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-sm">
        <h1 className="mb-1 text-2xl font-display font-bold">Account Access</h1>
        <p className="mb-5 text-sm text-muted-foreground">Sign in to use AI Assistant and Checkout.</p>

        <div className="mb-5 grid grid-cols-2 gap-2">
          <Button variant={mode === 'signin' ? 'default' : 'outline'} onClick={() => setMode('signin')}>
            Sign In
          </Button>
          <Button variant={mode === 'signup' ? 'default' : 'outline'} onClick={() => setMode('signup')}>
            Sign Up
          </Button>
        </div>

        {mode === 'signin' ? (
          <AuthFormSignin onSubmit={handleSignin} isSubmitting={isLoading} />
        ) : (
          <AuthFormSignup onSubmit={handleSignup} isSubmitting={isLoading} />
        )}
      </div>
    </div>
  );
}
