function badRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function isUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(value || ''));
}

export function validateProductIdParam(value) {
  if (!isUuid(value)) {
    throw badRequest('Invalid product id.');
  }

  return value;
}

export function validateReplaceItemsPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw badRequest('Request body must be an object.');
  }

  const items = Array.isArray(body.items) ? body.items : null;
  if (!items) {
    throw badRequest('items must be an array.');
  }

  const normalized = items.map((item, index) => {
    const productId = String(item?.productId || '').trim();
    const qty = Number(item?.qty);

    if (!isUuid(productId)) {
      throw badRequest(`items[${index}].productId must be a valid UUID.`);
    }

    if (!Number.isInteger(qty) || qty < 1) {
      throw badRequest(`items[${index}].qty must be an integer >= 1.`);
    }

    return { productId, qty };
  });

  return {
    items: normalized
  };
}

export function validateSetQtyPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw badRequest('Request body must be an object.');
  }

  const qty = Number(body.qty);
  if (!Number.isInteger(qty)) {
    throw badRequest('qty must be an integer.');
  }

  return { qty };
}
