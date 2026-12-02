import axios from 'axios';

function resolveBaseUrl() {
  const rawUrl = (
    import.meta.env.VITE_API_URL || 'https://mediolive-backend.onrender.com'
  ).trim();
  const withoutTrailingSlash = rawUrl.replace(/\/+$/, '');

  if (withoutTrailingSlash.endsWith('/api')) {
    return withoutTrailingSlash;
  }

  return `${withoutTrailingSlash}/api`;
}

const API = axios.create({
  baseURL: resolveBaseUrl(),
});

API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
    }
    return Promise.reject(error);
  }
);

export default API;