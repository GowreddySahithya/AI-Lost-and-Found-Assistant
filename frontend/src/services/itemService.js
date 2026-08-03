import api from './api';

export const itemService = {
  /** Report a new lost item (multipart/form-data with optional image) */
  reportLostItem: (formData) =>
    api.post('/items/lost', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),

  /** Report a new found item (multipart/form-data with optional image) */
  reportFoundItem: (formData) =>
    api.post('/items/found', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),

  /** List all lost items (public) */
  getLostItems: (params) => api.get('/items/lost', { params }),

  /** List all found items (public) */
  getFoundItems: (params) => api.get('/items/found', { params }),

  /** Get current user's lost items */
  getMyLostItems: () => api.get('/items/lost/my'),

  /** Get current user's found items */
  getMyFoundItems: () => api.get('/items/found/my'),

  /** Get a single lost item */
  getLostItem: (id) => api.get(`/items/lost/${id}`),

  /** Get a single found item */
  getFoundItem: (id) => api.get(`/items/found/${id}`),
};
