import axios from 'axios';

/**
 * Central Axios Instance for Backend API Communication.
 * Uses environment variable VITE_API_BASE_URL if set, or defaults to http://localhost:8000/api
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request Interceptor: Attached token headers once JWT authentication is implemented
api.interceptors.request.use(
  (config) => {
    // Placeholder for authorization token attachment
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Uniform error handling and response extraction
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const customError = {
      message: error.response?.data?.detail || error.message || 'An unexpected error occurred',
      status: error.response?.status,
    };
    return Promise.reject(customError);
  }
);

/**
 * Health Check API Call
 * GET /api/health -> { "status": "ok" }
 */
export const checkHealth = async () => {
  return await api.get('/health');
};

export default api;
