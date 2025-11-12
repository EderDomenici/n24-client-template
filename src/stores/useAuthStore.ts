import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '@/services/api';
import { User } from '@/types';
import { authLogger } from '@/lib/logger';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false,

      login: async (email: string, password: string, rememberMe: boolean = false) => {
        set({ loading: true });
        try {
          authLogger.info('Login attempt', { email, rememberMe });
          const response = await api.post('/admin/login', { email, password, rememberMe });
          
          // A API retorna apenas user (autenticação via cookies HTTP)
          const { user, ...userData } = response.data;
          const userInfo = user || userData;
          
          authLogger.info('Login successful', { userId: userInfo?.id, userName: userInfo?.name });
          
          set({ 
            user: userInfo, 
            token: null, // API usa cookies HTTP, não JWT
            isAuthenticated: true, 
            loading: false 
          });
        } catch (error) {
          authLogger.error('Login failed', error, { email });
          set({ loading: false });
          throw error;
        }
      },

      logout: () => {
        const { user } = get();
        authLogger.info('User logout', { userId: user?.id });
        set({ user: null, token: null, isAuthenticated: false });
      },

      checkAuth: async () => {
        const { isAuthenticated, user } = get();
        // Se já está autenticado E tem dados do usuário, não precisa verificar
        if (isAuthenticated && user) {
          return;
        }

        try {
          const response = await api.get('/admin/me');
          set({ user: response.data, isAuthenticated: true });
        } catch (error) {
          authLogger.error('Auth check failed', error);
          set({ user: null, token: null, isAuthenticated: false });
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
