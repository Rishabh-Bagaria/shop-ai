function badRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function normalizeString(value) {
  if (value == null) return null;
  return String(value).trim();
}

export function validateProfilePatch(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw badRequest('Request body must be an object');
  }

  const patch = {};

  if ('name' in body) {
    const name = normalizeString(body.name);
    if (!name || name.length > 100) {
      throw badRequest('Name must be between 1 and 100 characters.');
    }
    patch.name = name;
  }

  if ('email' in body) {
    const email = normalizeString(body.email)?.toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || email.length > 255 || !emailRegex.test(email)) {
      throw badRequest('Email must be a valid email address.');
    }
    patch.email = email;
  }

  if ('address' in body) {
    const address = normalizeString(body.address);
    if (!address || address.length > 500) {
      throw badRequest('Address must be between 1 and 500 characters.');
    }
    patch.address = address;
  }

  if (Object.keys(patch).length === 0) {
    throw badRequest('At least one profile field (name, email, address) must be provided.');
  }

  return patch;
}
