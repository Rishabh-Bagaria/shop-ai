import { extractCheckoutCustomer, extractNumber, isCheckoutPhrase, normalizeText } from './normalizers.js';

const BROWSE_HINTS = ['show', 'list', 'find', 'available', 'grocery', 'vegetable', 'vegetables', 'fruit', 'fruits'];

export function parseDeterministic(command, aiState) {
  const text = normalizeText(command);
  const customer = extractCheckoutCustomer(command);

  if (aiState?.status === 'pending_clarification') {
    return {
      type: 'PENDING_CLARIFICATION',
      command: text,
      customer
    };
  }

  if (customer && (customer.email || customer.address)) {
    return {
      type: 'CHECKOUT_DETAILS',
      customer
    };
  }

  if (isCheckoutPhrase(text) && /(checkout|check out|chekout|chechout|checkot)/.test(text)) {
    return {
      type: 'CHECKOUT'
    };
  }

  const removeMatch = text.match(/^(?:remove|delete)\s+(.+?)(?:\s+from\s+cart)?$/i);
  if (removeMatch) {
    return {
      type: 'REMOVE',
      query: removeMatch[1].trim()
    };
  }

  const updateMatch = text.match(/^(?:set|update|change)\s+(.+?)\s+(?:to|x)\s*(\d+)$/i);
  if (updateMatch) {
    return {
      type: 'UPDATE_QTY',
      query: updateMatch[1].trim(),
      qty: Number(updateMatch[2])
    };
  }

  const adjustMatch = text.match(/^(increase|decrease)\s+(.+?)\s*(?:by\s*(\d+))?$/i);
  if (adjustMatch) {
    return {
      type: 'ADJUST_QTY',
      query: adjustMatch[2].trim(),
      delta: (adjustMatch[1].toLowerCase() === 'decrease' ? -1 : 1) * Number(adjustMatch[3] || 1)
    };
  }

  const addMatch = text.match(/^(?:add|buy|get)\s*(\d+)?\s*(.+)$/i);
  if (addMatch) {
    let query = addMatch[2].trim();
    let maxPrice = null;
    const underMatch = query.match(/(.+?)\s+(?:under|below|less than)\s+(\d+(?:\.\d+)?)/i);
    if (underMatch) {
      query = underMatch[1].trim();
      maxPrice = Number(underMatch[2]);
    }

    query = query.replace(/\b(to\s+the\s+cart|cart|item|items|product|products)\b/gi, '').trim();
    if (!query) {
      return { type: 'UNKNOWN' };
    }

    return {
      type: 'ADD',
      query,
      qty: addMatch[1] ? Number(addMatch[1]) : 1,
      maxPrice
    };
  }

  if (BROWSE_HINTS.some((hint) => text.includes(hint))) {
    return {
      type: 'BROWSE',
      query: text
    };
  }

  if (extractNumber(text)) {
    return {
      type: 'POSSIBLE_DETAIL_ONLY',
      qty: extractNumber(text)
    };
  }

  return {
    type: 'UNKNOWN'
  };
}
