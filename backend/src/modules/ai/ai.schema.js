function badRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

export function validateAiPayload(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw badRequest('Request body must be an object.');
  }

  const command = String(payload.command || '').trim();
  if (!command || command.length > 500) {
    throw badRequest('Please provide a valid command (max 500 characters).');
  }

  const aiState = payload.aiState && typeof payload.aiState === 'object' ? payload.aiState : null;

  return {
    command,
    aiState,
    userId: payload.userId
  };
}
