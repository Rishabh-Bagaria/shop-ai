import { getHydratedCart, getAiCart, replaceUserCartItems } from '../cart/cart.service.js';
import { validateAiPayload } from './ai.schema.js';
import { handleAddToCart } from './handlers/handleAddToCart.js';
import { handleBrowse } from './handlers/handleBrowse.js';
import { handleCheckout } from './handlers/handleCheckout.js';
import { askForCheckoutDetails } from './handlers/handleClarification.js';
import { handleRemoveFromCart } from './handlers/handleRemoveFromCart.js';
import { handleUpdateQty } from './handlers/handleUpdateQty.js';
import { parseDeterministic } from './parsers/deterministicParser.js';
import { parseWithLlmFallback } from './parsers/fallbackLlmParser.js';
import { extractCheckoutCustomer, extractNumber, normalizeText } from './parsers/normalizers.js';
import { clearState, isPendingStateActive } from './state/aiStateMachine.js';

function defaultResponse({ messages, cart, nextAction = 'NONE', orderId = null, productSuggestions = [], aiState = null }) {
  return {
    messages,
    cart,
    nextAction,
    orderId,
    productSuggestions,
    aiState
  };
}

function parseLlmResultToDeterministicShape(parsed) {
  if (!parsed) return null;

  switch (parsed.intent) {
    case 'ADD_TO_CART':
      return {
        type: 'ADD',
        query: parsed.items?.[0]?.query,
        qty: parsed.items?.[0]?.qty || 1,
        maxPrice: parsed.items?.[0]?.maxPrice || null,
        category: parsed.items?.[0]?.category || null
      };
    case 'REMOVE_FROM_CART':
      return {
        type: 'REMOVE',
        query: parsed.items?.[0]?.query
      };
    case 'UPDATE_QTY':
      return {
        type: 'UPDATE_QTY',
        query: parsed.items?.[0]?.query,
        qty: parsed.items?.[0]?.qty
      };
    case 'CHECKOUT':
      return {
        type: 'CHECKOUT',
        customer: parsed.customer || {}
      };
    case 'ASK_CLARIFY':
      return {
        type: 'ASK_CLARIFY'
      };
    default:
      return null;
  }
}

function resolveSelectionByUserReply(candidates, rawCommand) {
  if (!Array.isArray(candidates) || !candidates.length) return null;
  const normalized = normalizeText(rawCommand);

  const byIndex = extractNumber(normalized);
  if (byIndex && byIndex >= 1 && byIndex <= candidates.length) {
    return candidates[byIndex - 1];
  }

  return candidates.find((candidate) =>
    normalizeText(candidate.title || '').includes(normalized) || normalized.includes(normalizeText(candidate.title || ''))
  );
}

async function handlePendingClarification({ aiState, command, updatedCart, userId }) {
  if (!isPendingStateActive(aiState)) return null;

  if (aiState.intent === 'CHECKOUT') {
    const incoming = extractCheckoutCustomer(command) || {};
    const customer = {
      ...(aiState.data?.customer || {}),
      ...incoming
    };

    return handleCheckout({ customer, updatedCart, userId });
  }

  if (aiState.intent === 'ADD_TO_CART') {
    const selection = resolveSelectionByUserReply(aiState.candidateProducts || [], command);
    if (!selection) {
      return {
        messages: ['Please select one product by number or name from the previous suggestions.'],
        updatedCart,
        aiState,
        nextAction: 'ASK_CLARIFY',
        orderId: null,
        productSuggestions: aiState.candidateProducts || []
      };
    }

    const qtyFromReply = extractNumber(command);
    const qty = qtyFromReply || aiState.data?.qty || 1;

    const idx = updatedCart.findIndex((entry) => entry.productId === selection.id);
    if (idx >= 0) {
      updatedCart[idx].qty += qty;
    } else {
      updatedCart.push({
        productId: selection.id,
        title: selection.title,
        price: Number(selection.price),
        qty
      });
    }

    return {
      messages: [`Added ${selection.title} (₹${selection.price}) × ${qty} to cart.`],
      updatedCart,
      aiState: clearState(),
      nextAction: 'NONE',
      orderId: null,
      productSuggestions: []
    };
  }

  if (aiState.intent === 'REMOVE_FROM_CART' || aiState.intent === 'UPDATE_QTY') {
    const selection = resolveSelectionByUserReply(aiState.data?.candidates || [], command);
    if (!selection) {
      return {
        messages: ['Please select one cart item by number or name from the previous options.'],
        updatedCart,
        aiState,
        nextAction: 'ASK_CLARIFY',
        orderId: null,
        productSuggestions: []
      };
    }

    const idx = updatedCart.findIndex((entry) => entry.productId === selection.productId);
    if (idx < 0) {
      return {
        messages: ['That item is no longer in your cart.'],
        updatedCart,
        aiState: clearState(),
        nextAction: 'NONE',
        orderId: null,
        productSuggestions: []
      };
    }

    if (aiState.intent === 'REMOVE_FROM_CART') {
      const removed = updatedCart.splice(idx, 1)[0];
      return {
        messages: [`Removed ${removed.title} from cart.`],
        updatedCart,
        aiState: clearState(),
        nextAction: 'NONE',
        orderId: null,
        productSuggestions: []
      };
    }

    const qty = extractNumber(command) || aiState.data?.qty;
    if (!qty || qty <= 0) {
      const removed = updatedCart.splice(idx, 1)[0];
      return {
        messages: [`Removed ${removed.title} from cart.`],
        updatedCart,
        aiState: clearState(),
        nextAction: 'NONE',
        orderId: null,
        productSuggestions: []
      };
    }

    updatedCart[idx].qty = qty;
    return {
      messages: [`Updated ${updatedCart[idx].title} quantity to ${qty}.`],
      updatedCart,
      aiState: clearState(),
      nextAction: 'NONE',
      orderId: null,
      productSuggestions: []
    };
  }

  return null;
}

async function buildResponse(result, userId, fallbackCart) {
  const nextCartItems = result?.updatedCart ?? fallbackCart;
  await replaceUserCartItems(userId, nextCartItems);
  const persistedCart = await getHydratedCart(userId);

  return defaultResponse({
    messages: result.messages,
    cart: persistedCart.items,
    nextAction: result.nextAction || 'NONE',
    orderId: result.orderId || null,
    productSuggestions: result.productSuggestions || [],
    aiState: result.aiState ?? null
  });
}

async function buildReadonlyResponse(result, userId) {
  const persistedCart = await getHydratedCart(userId);
  return defaultResponse({
    messages: result.messages,
    cart: persistedCart.items,
    nextAction: result.nextAction || 'NONE',
    orderId: result.orderId || null,
    productSuggestions: result.productSuggestions || [],
    aiState: result.aiState ?? null
  });
}

export async function runAiCommand(payload) {
  const { command, aiState, userId } = validateAiPayload(payload);
  let updatedCart = await getAiCart(userId);

  const pendingResult = await handlePendingClarification({ aiState, command, updatedCart, userId });
  if (pendingResult) {
    if (pendingResult.orderId) {
      return buildReadonlyResponse(pendingResult, userId);
    }

    return buildResponse(pendingResult, userId, updatedCart);
  }

  const deterministic = parseDeterministic(command, aiState);
  let parsed = deterministic;

  if (deterministic.type === 'UNKNOWN' || deterministic.type === 'POSSIBLE_DETAIL_ONLY') {
    const llmParsed = await parseWithLlmFallback(command, updatedCart);
    parsed = parseLlmResultToDeterministicShape(llmParsed) || deterministic;
  }

  if (parsed.type === 'CHECKOUT_DETAILS') {
    const checkoutResult = await handleCheckout({
      customer: parsed.customer,
      updatedCart,
      userId
    });

    if (checkoutResult.orderId) {
      return buildReadonlyResponse(checkoutResult, userId);
    }

    return buildResponse(checkoutResult, userId, updatedCart);
  }

  if (parsed.type === 'BROWSE') {
    const browse = await handleBrowse({ query: command });
    return buildReadonlyResponse(
      {
        ...browse,
        orderId: null,
        aiState: null,
        updatedCart
      },
      userId
    );
  }

  if (parsed.type === 'ADD') {
    const result = await handleAddToCart({ parsed, updatedCart });
    return buildResponse(result, userId, updatedCart);
  }

  if (parsed.type === 'REMOVE') {
    const result = handleRemoveFromCart({ parsed, updatedCart });
    return buildResponse(result, userId, updatedCart);
  }

  if (parsed.type === 'UPDATE_QTY') {
    const result = handleUpdateQty({ parsed, updatedCart });
    return buildResponse(result, userId, updatedCart);
  }

  if (parsed.type === 'ADJUST_QTY') {
    const found = updatedCart.find((entry) => entry.title.toLowerCase().includes(parsed.query.toLowerCase()));
    if (!found) {
      return buildReadonlyResponse(
        {
          messages: [`"${parsed.query}" is not in your cart.`],
          updatedCart,
          aiState: null,
          productSuggestions: []
        },
        userId
      );
    }

    const parsedQty = Math.max(0, found.qty + parsed.delta);
    const result = handleUpdateQty({ parsed: { query: found.title, qty: parsedQty }, updatedCart });
    return buildResponse(result, userId, updatedCart);
  }

  if (parsed.type === 'CHECKOUT') {
    const result = await handleCheckout({
      customer: parsed.customer || {},
      updatedCart,
      userId
    });

    if (!result.aiState && (!result.messages || !result.messages.length)) {
      Object.assign(result, askForCheckoutDetails({}));
    }

    if (result.orderId) {
      return buildReadonlyResponse(result, userId);
    }

    return buildResponse(result, userId, updatedCart);
  }

  return buildReadonlyResponse(
    {
      messages: [
        'I can help with browsing, adding, removing, updating quantity, and checkout. Tell me what you want to do.'
      ],
      updatedCart,
      nextAction: 'ASK_CLARIFY',
      orderId: null,
      productSuggestions: [],
      aiState: null
    },
    userId
  );
}
