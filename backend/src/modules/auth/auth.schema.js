const USERNAME_PATTERN = /^[a-z0-9_]{3,50}$/;

function badRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

export function validateAuthPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw badRequest('Request body must be an object');
  }

  const username = String(body.username || '')
    .trim()
    .toLowerCase();
  const password = String(body.password || '');

  if (!USERNAME_PATTERN.test(username)) {
    throw badRequest(
      'Username must be 3-50 characters and contain only lowercase letters, numbers, or underscores.'
    );
  }

  if (password.length < 8) {
    throw badRequest('Password must be at least 8 characters long.');
  }

  return { username, password };
}
