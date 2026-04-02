import { create } from 'zustand';

interface User {
  id: string;
  email: string;
  role: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: (() => {
    try {
      return JSON.parse(localStorage.getItem('hms_user') || 'null');
    } catch {
      return null;
    }
  })(),
  token: localStorage.getItem('hms_token'),
  isAuthenticated: !!localStorage.getItem('hms_token'),

  setAuth: (user: User, token: string) => {
    localStorage.setItem('hms_user', JSON.stringify(user));
    localStorage.setItem('hms_token', token);
    set({ user, token, isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem('hms_user');
    localStorage.removeItem('hms_token');
    set({ user: null, token: null, isAuthenticated: false });
  },
}));
