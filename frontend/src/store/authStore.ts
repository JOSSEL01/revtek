import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '../types';
import { authService } from '../api';

interface AuthState {
  user: User | null;
  token: string | null;
  login: (user: User, token?: string | null) => void;
  logout: () => void;
  logoutWithApi: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      login: (user, token = 'session-active') => set({ user, token }),
      logout: () => set({ user: null, token: null }),
      logoutWithApi: async () => {
        const currentUser = get().user;
        try {
          if (currentUser?.email) {
            await authService.logout(currentUser.email, currentUser.fullName);
          }
        } catch {
          // Si el backend no responde al cerrar sesión, limpiamos igual el estado local
        } finally {
          set({ user: null, token: null });
        }
      },
    }),
    {
      name: 'revtek-auth',
      partialize: (state) => ({ user: state.user, token: state.token }),
    },
  ),
);