import { describe, expect, it } from 'vitest';
import { isValidCartItem, normalizeCartItems, useCartStore } from './cartStore';

describe('cartStore normalization', () => {
  it('keeps valid items', () => {
    const items = [
      {
        product: { id: 'p1', title: 'Item 1', price: 100 },
        qty: 2
      }
    ];

    const normalized = normalizeCartItems(items);
    expect(normalized).toHaveLength(1);
    expect(normalized[0].qty).toBe(2);
    expect(normalized[0].product.price).toBe(100);
  });

  it('drops malformed items and keeps valid ones', () => {
    const normalized = normalizeCartItems([
      null,
      { qty: 2 },
      { product: { id: 'p1', title: 'Good', price: 10 }, qty: 1 },
      { product: { id: 'p2', title: 'Bad price', price: 'abc' }, qty: 1 }
    ]);

    expect(normalized).toHaveLength(1);
    expect(normalized[0].product.id).toBe('p1');
  });

  it('deduplicates by product id and merges qty', () => {
    const normalized = normalizeCartItems([
      { product: { id: 'p1', title: 'Item 1', price: 99 }, qty: 1 },
      { product: { id: 'p1', title: 'Item 1', price: '99' }, qty: 2 }
    ]);

    expect(normalized).toHaveLength(1);
    expect(normalized[0].qty).toBe(3);
  });

  it('coerces qty to positive integer', () => {
    const normalized = normalizeCartItems([{ product: { id: 'p1', title: 'Item 1', price: 99 }, qty: 2.8 }]);
    expect(normalized[0].qty).toBe(2);
  });

  it('validates cart item shape', () => {
    expect(isValidCartItem({ product: { id: 'p1', title: 'A', price: 10 }, qty: 1 })).toBe(true);
    expect(isValidCartItem({ product: { id: 'p1', title: 'A' }, qty: 1 })).toBe(false);
    expect(isValidCartItem({ qty: 1 })).toBe(false);
  });

  it('total does not throw with malformed state', () => {
    useCartStore.setState({
      items: [{ product: { id: 'p1', title: 'Item', price: 10 }, qty: 2 }, { qty: 4 }, null]
    });

    expect(() => useCartStore.getState().total()).not.toThrow();
    expect(useCartStore.getState().total()).toBe(20);
  });
});
