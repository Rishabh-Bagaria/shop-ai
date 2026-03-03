function firstNonEmpty(...values) {
  for (const value of values) {
    const normalized = String(value ?? '').trim();
    if (normalized) return normalized;
  }

  return '';
}

function normalizeInline(value) {
  return String(value ?? '')
    .trim()
    .replace(/\s+/g, ' ');
}

export function buildInitialCheckoutValues({ user, aiState }) {
  const customer = aiState?.data?.customer ?? {};

  return {
    name: firstNonEmpty(customer.name, user?.name),
    email: firstNonEmpty(customer.email, user?.email),
    address: firstNonEmpty(customer.address, user?.address)
  };
}

export function buildCheckoutCommand({ name, email, address }) {
  const safeName = normalizeInline(name);
  const safeEmail = normalizeInline(email);
  const safeAddress = normalizeInline(address);

  return `Name ${safeName} Email ${safeEmail} Address ${safeAddress}`;
}
