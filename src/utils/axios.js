import axios from 'axios';
import { useAuthStore } from '../stores/auth';

// Base instance for all API calls
const instance = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL || 'http://localhost:5000'
});

// attach token from store on each request
instance.interceptors.request.use(
  (config) => {
    const store = useAuthStore();
    if (store.token) {
      config.headers.Authorization = `Bearer ${store.token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default instance;
