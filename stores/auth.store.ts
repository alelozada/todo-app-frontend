import { useFetch } from 'nuxt/app';
import { defineStore } from 'pinia';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as { id: number; email: string; name: string } | null,
    token: null as string | null,
    loading: false,
    error: null as string | null,
  }),
  
  getters: {
    isAuthenticated: (state) => !!state.token,
    userName: (state) => state.user?.name || '',
  },
  
  actions: {
    async login(email: string, password: string) {
      this.loading = true;
      this.error = null;
      
      try {
        const response = await $fetch<any>('http://localhost:3000/auth/login', {
          method: 'POST',
          body: { email, password }
        });
        
        // Guardar en estado
        this.token = response.access_token;
        this.user = response.user;
        
        // Guardar en localStorage para persistencia
        if (this.token && this.user) {
          localStorage.setItem('auth_token', this.token);
          localStorage.setItem('user_data', JSON.stringify(this.user));
        }
        
        return response;
      } catch (error: any) {
        this.error = error.data?.message || 'Error en el login';
        throw error;
      } finally {
        this.loading = false;
      }
    },
    
    async register(userData: { email: string; password: string; name: string }) {
      this.loading = true;
      this.error = null;
      
      try {
        const response = await $fetch<any>('http://localhost:3000/auth/register', {
          method: 'POST',
          body: userData
        });
        
        // Auto-login después del registro
        this.token = response.access_token;
        this.user = response.user;
        
        if (this.token && this.user) {
          localStorage.setItem('auth_token', this.token);
          localStorage.setItem('user_data', JSON.stringify(this.user));
        }
        
        return response;
      } catch (error: any) {
        this.error = error.data?.message || 'Error en el registro';
        throw error;
      } finally {
        this.loading = false;
      }
    },
    
    logout() {
      this.token = null;
      this.user = null;
      this.error = null;
      
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user_data');
    },
    
    initializeAuth() {
      // Restaurar sesión desde localStorage al recargar
      const token = localStorage.getItem('auth_token');
      const userData = localStorage.getItem('user_data');
      
      if (token && userData) {
        this.token = token;
        this.user = JSON.parse(userData);
      }
    }
  }
});