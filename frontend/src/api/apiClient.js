import axios from 'axios';

/**
 * Central Axios instance. Every API call goes through this.
 *  - Base URL in one place
 *  - JWT auth header attached automatically (request interceptor)
 *  - Global error handling (response interceptor)
 */
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor — attach the admin JWT to every outgoing call
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — log errors; bounce to login on 401/403
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('[API Error]', error.response?.data || error.message);
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      localStorage.removeItem('adminToken');
      // '/signin', not '/admin/login' — the per-role login pages were removed
      // when the three logins were consolidated. Redirecting to the old path
      // sent expired-session admins to the 404 page.
      if (!window.location.pathname.includes('/signin')) {
        window.location.href = '/signin';
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;