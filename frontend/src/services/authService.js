import api from './api';

export const authService = {
  /** Register a new account and receive a JWT token */
  register: (data) => api.post('/auth/register', data),

  /** Login with email/password and receive a JWT token */
  login: (data) => api.post('/auth/login', data),

  /** Fetch the currently authenticated user's profile */
  getMe: () => api.get('/auth/me'),
};
