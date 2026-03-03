const STATE_TTL_MS = 10 * 60 * 1000;

export function createPendingState({ intent, missing = [], data = {}, candidateProducts = [] }) {
  return {
    status: 'pending_clarification',
    intent,
    missing,
    data,
    candidateProducts,
    expiresAt: new Date(Date.now() + STATE_TTL_MS).toISOString()
  };
}

export function isPendingStateActive(aiState) {
  if (!aiState || aiState.status !== 'pending_clarification') return false;
  if (!aiState.expiresAt) return false;
  return Date.now() < new Date(aiState.expiresAt).getTime();
}

export function clearState() {
  return null;
}
