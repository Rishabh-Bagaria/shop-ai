import { apiClient } from '@/integrations/api/client';

export function signup(input) {
  return apiClient.post('/api/auth/signup', input);
}

export function signin(input) {
  return apiClient.post('/api/auth/signin', input);
}

export function signout() {
  return apiClient.post('/api/auth/signout', {});
}

export function fetchMe() {
  return apiClient.get('/api/auth/me');
}

export function getMyProfile() {
  return apiClient.get('/api/users/me/profile');
}

export function updateMyProfile(input) {
  return apiClient.put('/api/users/me/profile', input);
}
