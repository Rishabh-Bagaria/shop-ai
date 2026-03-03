const CHECKOUT_TYPO_REGEX = /\b(check\s*out|checkout|chekout|chechout|chek\s*out|checkot)\b/i;

export function normalizeText(input) {
  return String(input || '')
    .toLowerCase()
    .replace(/[!?.,]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenize(input) {
  return normalizeText(input)
    .split(/\s+/)
    .map((token) => token.trim())
    .filter(Boolean);
}

export function extractNumber(input) {
  const match = String(input || '').match(/\b(\d+)\b/);
  return match ? Number(match[1]) : null;
}

export function isCheckoutPhrase(text) {
  return CHECKOUT_TYPO_REGEX.test(text);
}

export function extractCheckoutCustomer(command) {
  const raw = String(command || '').trim();
  if (!raw) return null;

  const emailMatch = raw.match(/\bemail\b\s*:?\s*([^\s,;]+@[^\s,;]+)/i);
  const addressMatch = raw.match(/\baddress\b\s*:?\s*(.+)$/i);
  const nameMatch = raw.match(/\bname\b\s*:?\s*(.+?)(?=\s+\bemail\b|\s+\baddress\b|$)/i);

  if (!emailMatch && !addressMatch && !nameMatch) return null;

  return {
    name: nameMatch?.[1]?.trim() || null,
    email: emailMatch?.[1]?.trim() || null,
    address: addressMatch?.[1]?.trim() || null
  };
}
