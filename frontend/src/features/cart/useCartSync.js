import { useEffect, useRef } from 'react';
import { hydrateServerCartIntoStore, resetToGuestCart, syncCartAfterAuthLocalWins } from './cartSync';

export function useCartSync({ user, isInitialized }) {
  const previousUserIdRef = useRef(null);

  useEffect(() => {
    if (!isInitialized) {
      return;
    }

    const previousUserId = previousUserIdRef.current;
    const currentUserId = user?.id || null;

    if (!currentUserId && previousUserId) {
      resetToGuestCart();
      previousUserIdRef.current = null;
      return;
    }

    if (!currentUserId) {
      previousUserIdRef.current = null;
      return;
    }

    const isFreshSignin = !previousUserId || previousUserId !== currentUserId;

    if (isFreshSignin) {
      syncCartAfterAuthLocalWins().catch(() => {
        hydrateServerCartIntoStore().catch(() => {
          // Keep local state unchanged if backend fetch fails.
        });
      });
      previousUserIdRef.current = currentUserId;
      return;
    }

    hydrateServerCartIntoStore().catch(() => {
      // Keep previous state when refresh fails.
    });
  }, [isInitialized, user]);
}
