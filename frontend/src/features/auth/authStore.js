import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  user: null,
  isInitialized: false,
  isLoading: false,
  setUser: (user) => set({ user }),
  clearUser: () => set({ user: null }),
  setInitialized: (value) => set({ isInitialized: value }),
  setLoading: (value) => set({ isLoading: value })
}));
