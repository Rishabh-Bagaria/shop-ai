export function buildAiPayload({ command, aiState }) {
  return {
    command,
    aiState: aiState || null
  };
}
