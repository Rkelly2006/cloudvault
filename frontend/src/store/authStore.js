import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import * as authApi from '../api/auth';

/**
 * Global auth store. Token is persisted to localStorage so a reload
 * keeps the user logged in.
 */
export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      loading: false,
      isAuthenticated: () => !!get().token,

      login: async (creds) => {
        set({ loading: true });
        try {
          const { token, user } = await authApi.login(creds);
          localStorage.setItem('token', token);
          set({ user, token, loading: false });
          return user;
        } catch (err) {
          set({ loading: false });
          throw err;
        }
      },

      register: async (data) => {
        set({ loading: true });
        try {
          const { token, user } = await authApi.register(data);
          localStorage.setItem('token', token);
          set({ user, token, loading: false });
          return user;
        } catch (err) {
          set({ loading: false });
          throw err;
        }
      },

      logout: async () => {
        try {
          await authApi.logout();
        } catch (_) {
          /* ignore */
        }
        localStorage.removeItem('token');
        set({ user: null, token: null });
      },

      hydrate: async () => {
        const stored = localStorage.getItem('token');
        if (!stored) return;
        try {
          const { user } = await authApi.me();
          set({ user, token: stored });
        } catch (_) {
          localStorage.removeItem('token');
          set({ user: null, token: null });
        }
      },

      setUser: (user) => set({ user }),
    }),
    {
      name: 'cloudvault-auth',
      partialize: (state) => ({ token: state.token }),
    }
  )
);
