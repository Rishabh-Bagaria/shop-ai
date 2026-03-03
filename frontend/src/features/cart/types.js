export function toServerCartItems(items) {
  const source = Array.isArray(items) ? items : [];

  return source
    .map((item) => {
      const productId = item?.product?.id;
      const qty = Number(item?.qty);

      if (!productId || !Number.isFinite(qty) || qty <= 0) {
        return null;
      }

      return {
        productId,
        qty: Math.max(1, Math.floor(qty))
      };
    })
    .filter(Boolean);
}
