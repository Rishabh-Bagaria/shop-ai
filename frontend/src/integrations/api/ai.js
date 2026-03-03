import { apiClient } from './client';

export async function runAiCommand(input) {
  return apiClient.post('/api/ai/command', input);
}
