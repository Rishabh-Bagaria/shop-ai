import { fetchMyCart, replaceMyCartItems } from './api';
import { toServerCartItems } from './types';
import { useCartStore } from '@/store/cartStore';

const GUEST_SYNC_KEY = 'cart-guest-sync';

function readGuestDraft() {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem(GUEST_SYNC_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeGuestDraft(items) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(GUEST_SYNC_KEY, JSON.stringify(items));
}

function clearGuestDraft() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(GUEST_SYNC_KEY);
}

export function captureGuestCartForNextAuthSync() {
  const state = useCartStore.getState();
  if (state.mode !== 'guest') {
    return;
  }

  const payload = toServerCartItems(state.items);
  if (!payload.length) {
    clearGuestDraft();
    return;
  }

  writeGuestDraft(payload);
}

export async function hydrateServerCartIntoStore() {
  const cart = await fetchMyCart();
  const store = useCartStore.getState();
  store.setMode('server');
  store.setItems(cart.items || []);
  return cart;
}

export async function syncCartAfterAuthLocalWins() {
  const guestDraft = readGuestDraft();
  if (guestDraft && guestDraft.length > 0) {
    await replaceMyCartItems(guestDraft);
  }

  clearGuestDraft();
  return hydrateServerCartIntoStore();
}

export function resetToGuestCart() {
  const store = useCartStore.getState();
  store.setMode('guest');
  store.clearCart();
  clearGuestDraft();
}
