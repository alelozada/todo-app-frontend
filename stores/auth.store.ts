import { defineStore } from 'pinia';

export const useAuthStore = defineStore('auth', {
  // Estado
  state: () => ({
    user: null as { id: number; email: string; name: string } | null,
    token: null as string | null,
  }),
  
  // Getters
  getters: {
    isAuthenticated: (state) => !!state.token,
  },
  
  // Actions
  actions: {
    // Lógica de login, registro, logout
  }
});