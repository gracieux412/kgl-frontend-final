import { defineStore } from 'pinia';
import axios from '../utils/axios';

// Helper to decode JWT
function decodeToken(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload;
  } catch {
    return null;
  }
}

// Remove sensitive fields from user object
function sanitizeUser(user) {
  if (!user || typeof user !== 'object') return user;
  const clone = { ...user };
  delete clone.password;
  delete clone.hashedPassword;
  delete clone.hash;
  delete clone.salt;
  delete clone.token;
  delete clone.refreshToken;
  delete clone.accessToken;
  return clone;
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('token') || ''
  }),
  getters: {
    isAuthenticated: (state) => !!state.token && !state.isTokenExpired,
    isDirector: (state) => state.user?.role === 'director',
    isBranchManager: (state) => state.user?.role === 'manager',
    isSalesAgent: (state) => state.user?.role === 'sale-agent',
    branch: (state) => state.user?.branch,
    isTokenExpired: (state) => {
      if (!state.token) return true;
      const payload = decodeToken(state.token);
      if (!payload || !payload.exp) return true;
      return Date.now() >= payload.exp * 1000;
    }
  },
  actions: {
    async login(credentials) {
      try {
        const payload = { password: credentials.password };
        if (credentials.email && credentials.email.includes('@')) {
          payload.email = credentials.email;
        } else if (credentials.email) {
          payload.username = credentials.email;
        }
        const res = await axios.post('/login', payload);
        this.token = res.data.token;
        this.user = sanitizeUser(res.data.user);

        // persist
        localStorage.setItem('token', this.token);

        // set header for future requests
        axios.defaults.headers.common['Authorization'] = `Bearer ${this.token}`;

        return true;
      } catch (err) {
        // rethrow so caller can show messages
        throw err;
      }
    },
    async hydrateUser() {
      if (!this.token || this.isTokenExpired || this.user) return;
      try {
        axios.defaults.headers.common['Authorization'] = `Bearer ${this.token}`;
        const endpoints = ['/me', '/users/me', '/auth/me'];
        let fetched = null;
        for (const ep of endpoints) {
          try {
            const r = await axios.get(ep);
            const u = r.data?.user ?? r.data?.data ?? r.data;
            if (u) {
              fetched = u;
              break;
            }
          } catch {}
        }
        if (!fetched) {
          const payload = decodeToken(this.token);
          if (payload) {
            fetched = {
              role: payload.role || payload.user?.role || payload.claims?.role,
              email: payload.email || payload.user?.email,
              username: payload.username || payload.user?.username,
              branch: payload.branch || payload.user?.branch
            };
          }
        }
        if (fetched) this.user = sanitizeUser(fetched);
      } catch (e) {
      }
    },
    async logout() {
      this.token = '';
      this.user = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      delete axios.defaults.headers.common['Authorization'];
    },
    checkTokenAndLogout() {
      if (this.isTokenExpired) {
        this.token = '';
        this.user = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        delete axios.defaults.headers.common['Authorization'];
      }
    }
  }
});
