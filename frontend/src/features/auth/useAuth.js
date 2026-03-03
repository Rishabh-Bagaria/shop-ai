import { useCallback, useEffect } from 'react';
import { captureGuestCartForNextAuthSync, resetToGuestCart } from '@/features/cart/cartSync';
import { fetchMe, signin as signinApi, signout as signoutApi, signup as signupApi } from './api';
import { useAuthStore } from './authStore';

export function useAuth() {
  const user = useAuthStore((state) => state.user);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const isLoading = useAuthStore((state) => state.isLoading);
  const setUser = useAuthStore((state) => state.setUser);
  const clearUser = useAuthStore((state) => state.clearUser);
  const setInitialized = useAuthStore((state) => state.setInitialized);
  const setLoading = useAuthStore((state) => state.setLoading);

  const refreshMe = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetchMe();
      setUser(response.user);
    } catch (error) {
      if (error?.status === 401) {
        clearUser();
      } else {
        throw error;
      }
    } finally {
      setInitialized(true);
      setLoading(false);
    }
  }, [clearUser, setInitialized, setLoading, setUser]);

  const signin = useCallback(
    async (input) => {
      setLoading(true);
      try {
        captureGuestCartForNextAuthSync();
        const response = await signinApi(input);
        setUser(response.user);
        setInitialized(true);
        return response;
      } finally {
        setLoading(false);
      }
    },
    [setInitialized, setLoading, setUser]
  );

  const signup = useCallback(
    async (input) => {
      setLoading(true);
      try {
        captureGuestCartForNextAuthSync();
        const response = await signupApi(input);
        setUser(response.user);
        setInitialized(true);
        return response;
      } finally {
        setLoading(false);
      }
    },
    [setInitialized, setLoading, setUser]
  );

  const signout = useCallback(async () => {
    setLoading(true);
    try {
      await signoutApi();
      clearUser();
      setInitialized(true);
      resetToGuestCart();
    } finally {
      setLoading(false);
    }
  }, [clearUser, setInitialized, setLoading]);

  return {
    user,
    isInitialized,
    isLoading,
    refreshMe,
    signin,
    signup,
    signout
  };
}

export function useAuthBootstrap() {
  const { isInitialized, isLoading, refreshMe } = useAuth();

  useEffect(() => {
    if (!isInitialized && !isLoading) {
      refreshMe().catch(() => {
        // Errors are handled by useAuth state transitions.
      });
    }
  }, [isInitialized, isLoading, refreshMe]);
}
