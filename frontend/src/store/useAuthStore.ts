import { create } from 'zustand';
import axios from 'axios';

// Configure default base URL for API
const API_URL = 'http://localhost:5000/api';
axios.defaults.baseURL = API_URL;

interface User {
  id: string;
  name: string;
  engineerId: string;
  email: string;
  role: 'Admin' | 'Engineer' | 'Operator';
}

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string, rememberMe: boolean) => Promise<boolean>;
  register: (userData: Omit<User, 'id'> & { password: string }) => Promise<boolean>;
  logout: () => void;
  fetchMe: () => Promise<void>;
  clearError: () => void;
}

// Check local storage for existing session token
const savedToken = localStorage.getItem('token') || sessionStorage.getItem('token');
if (savedToken) {
  axios.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: savedToken,
  user: null,
  isAuthenticated: !!savedToken,
  loading: false,
  error: null,

  clearError: () => set({ error: null }),

  login: async (email, password, rememberMe) => {
    set({ loading: true, error: null });
    try {
      const response = await axios.post('/auth/login', { email, password });
      const { token, user } = response.data;

      if (rememberMe) {
        localStorage.setItem('token', token);
      } else {
        sessionStorage.setItem('token', token);
      }

      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      set({
        token,
        user,
        isAuthenticated: true,
        loading: false,
        error: null
      });
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Login failed. Please check credentials.';
      set({ error: msg, loading: false });
      return false;
    }
  },

  register: async (userData) => {
    set({ loading: true, error: null });
    try {
      const response = await axios.post('/auth/register', userData);
      const { token, user } = response.data;

      // Always save to session storage by default on registration
      sessionStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      set({
        token,
        user,
        isAuthenticated: true,
        loading: false,
        error: null
      });
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Registration failed. Engineer ID or email might be taken.';
      set({ error: msg, loading: false });
      return false;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    set({
      token: null,
      user: null,
      isAuthenticated: false,
      loading: false,
      error: null
    });
  },

  fetchMe: async () => {
    const currentToken = localStorage.getItem('token') || sessionStorage.getItem('token');
    if (!currentToken) {
      set({ isAuthenticated: false, user: null });
      return;
    }
    
    set({ loading: true });
    try {
      axios.defaults.headers.common['Authorization'] = `Bearer ${currentToken}`;
      const response = await axios.get('/auth/me');
      set({
        user: response.data.user,
        isAuthenticated: true,
        loading: false
      });
    } catch (err) {
      // Token expired or invalid
      localStorage.removeItem('token');
      sessionStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
      set({
        token: null,
        user: null,
        isAuthenticated: false,
        loading: false
      });
    }
  }
}));
