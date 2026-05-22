// Path: src/lib/api.ts
import axios from 'axios';

export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    // If the server returns our standardized envelope { success: true, data: ... }
    if (response.data && typeof response.data === 'object' && response.data.hasOwnProperty('success')) {
      if (response.data.success) {
        // Just return the payload data instead of whole response object to make it seamless
        // Wait, standard axios usage returns the `response` object.
        // We will just mutate response.data to be response.data.data so that existing code `res.data` still works but points to payload
        // Also attach message if any.
        const originalData = response.data;
        response.data = originalData.data;
        (response as any).message = originalData.message; 
      }
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Disconnect socket or clear auth state if needed
      // (handeled mostly in authStore via query error handling or listener)
    }
    return Promise.reject(error);
  }
);
