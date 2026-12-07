import axios from "axios";

/**
 * Base address of the backend.
 *
 * Read from VITE_API_BASE_URL so the app can run against a backend on any host
 * or port. It used to be hardcoded to localhost, which meant the app only
 * worked on the machine running the backend — fine while developing, but it
 * breaks the moment you demo from a different laptop.
 *
 * Set it in frontend/.env.local, e.g.
 *   VITE_API_BASE_URL=http://192.168.1.20:8080
 * The fallback keeps local development working with no config at all.
 */
const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"}/api`,
});

// This runs BEFORE every request is sent.
// It automatically attaches your JWT token (if you're logged in)
// so you don't have to add it manually on every page.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;