// Cliente HTTP único para hablar con el backend. Todas las páginas deben usar esta
// instancia (no axios directamente) para que se agregue el token y se maneje el 401.

import axios from 'axios';

// URL del backend: VITE_BASE_URL en .env (local) o en Environment de Render.
// Vite la incrusta al compilar: si cambia, hay que volver a desplegar el frontend.
const api = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL || 'http://localhost:4000/api',
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Si el token expiró o es inválido, se limpia la sesión y se regresa al login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    if (error.response?.status === 401 && !url.includes('/auth/login') && !url.includes('/auth/logout')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
