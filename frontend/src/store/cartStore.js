import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { replaceMyCartItems, updateMyCartItemQty } from '@/features/cart/api';
import { toServerCartItems } from '@/features/cart/types';

const isDevelopment = import.meta.env.DEV;

export function isValidCartItem(item) {
  if (!item || typeof item !== 'object') return false;
  if (!item.product || typeof item.product !== 'object') return false;
  if (!item.product.id || !item.product.title) return false;

  const price = Number(item.product.price);
  if (!Number.isFinite(price) || price < 0) return false;

  const qty = Number(item.qty);
  return Number.isFinite(qty) && qty > 0;
}

export function normalizeCartItems(items) {
  const rawItems = Array.isArray(items) ? items : [];
  const merged = new Map();
  let droppedCount = 0;

  for (const entry of rawItems) {
    if (!isValidCartItem(entry)) {
      droppedCount += 1;
      continue;
    }

    const product = {
      ...entry.product,
      price: Number(entry.product.price)
    };
    const qty = Math.max(1, Math.floor(Number(entry.qty)));
    const existing = merged.get(product.id);
    if (existing) {
      existing.qty += qty;
      continue;
    }

    merged.set(product.id, {
      product,
      qty
    });
  }

  if (isDevelopment && droppedCount > 0) {
    console.warn(`[cartStore] Dropped ${droppedCount} invalid cart item(s) from state hydration/update.`);
  }

  return [...merged.values()];
}

async function replaceServerCartAndHydrate(nextItems, set) {
  const payload = toServerCartItems(nextItems);
  const cart = await replaceMyCartItems(payload);
  set({
    mode: 'server',
    items: normalizeCartItems(cart.items)
  });
}

export const useCartStore = create()(
  persist(
    (set, get) => ({
      mode: 'guest',
      items: [],
      setMode: (mode) => {
        if (mode !== 'guest' && mode !== 'server') return;
        set({ mode });
      },
      addItem: async (product, qty = 1) => {
        if (!product || !product.id || !product.title) {
          if (isDevelopment) console.warn('[cartStore] Ignored addItem call with invalid product payload.');
          return;
        }

        const safePrice = Number(product.price);
        if (!Number.isFinite(safePrice) || safePrice < 0) {
          if (isDevelopment) console.warn('[cartStore] Ignored addItem call with invalid product price.');
          return;
        }

        const safeQty = Math.max(1, Math.floor(Number(qty) || 1));
        const normalizedItems = normalizeCartItems(get().items);
        const existing = normalizedItems.find((item) => item.product.id === product.id);

        const nextItems = existing
          ? normalizedItems.map((item) =>
              item.product.id === product.id ? { ...item, qty: item.qty + safeQty } : item
            )
          : [
              ...normalizedItems,
              {
                product: {
                  ...product,
                  price: safePrice
                },
                qty: safeQty
              }
            ];

        if (get().mode === 'server') {
          await replaceServerCartAndHydrate(nextItems, set);
          return;
        }

        set({ items: nextItems });
      },
      removeItem: async (productId) => {
        const nextItems = normalizeCartItems(get().items).filter((item) => item.product.id !== productId);

        if (get().mode === 'server') {
          await replaceServerCartAndHydrate(nextItems, set);
          return;
        }

        set({ items: nextItems });
      },
      updateQty: async (productId, qty) => {
        if (get().mode === 'server') {
          const cart = await updateMyCartItemQty(productId, Math.floor(Number(qty) || 0));
          set({
            mode: 'server',
            items: normalizeCartItems(cart.items)
          });
          return;
        }

        if (qty <= 0) {
          await get().removeItem(productId);
          return;
        }

        const safeQty = Math.max(1, Math.floor(Number(qty) || 1));
        set((state) => ({
          items: normalizeCartItems(state.items).map((item) =>
            item.product.id === productId ? { ...item, qty: safeQty } : item
          )
        }));
      },
      replaceItem: async (oldProductId, newProduct, qty = 1) => {
        if (!newProduct || !newProduct.id || !newProduct.title) return;
        const safePrice = Number(newProduct.price);
        if (!Number.isFinite(safePrice) || safePrice < 0) return;

        const safeQty = Math.max(1, Math.floor(Number(qty) || 1));
        const nextItems = normalizeCartItems(get().items).map((item) =>
          item.product.id === oldProductId
            ? {
                product: {
                  ...newProduct,
                  price: safePrice
                },
                qty: safeQty
              }
            : item
        );

        if (get().mode === 'server') {
          await replaceServerCartAndHydrate(nextItems, set);
          return;
        }

        set({ items: nextItems });
      },
      clearCart: async () => {
        if (get().mode === 'server') {
          await replaceServerCartAndHydrate([], set);
          return;
        }

        set({ items: [] });
      },
      setItems: (items) =>
        set({
          items: normalizeCartItems(items)
        }),
      total: () =>
        normalizeCartItems(get().items).reduce(
          (sum, item) => sum + Number(item.product?.price || 0) * Math.max(1, Number(item.qty) || 1),
          0
        )
    }),
    {
      name: 'cart-storage',
      merge: (persistedState, currentState) => {
        const safeState = persistedState && typeof persistedState === 'object' ? persistedState : {};

        return {
          ...currentState,
          ...safeState,
          mode: 'guest',
          items: normalizeCartItems(safeState.items)
        };
      }
    }
  )
);
