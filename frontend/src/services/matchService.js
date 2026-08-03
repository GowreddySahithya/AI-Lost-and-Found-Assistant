import api from './api';

export const matchService = {
  /** Get all matches where current user is the lost-item owner */
  getMyMatches: () => api.get('/matches/my'),

  /** Get all matches related to current user (owner or finder) */
  getAllMyMatches: () => api.get('/matches/all'),

  /** Get a single match by ID */
  getMatch: (id) => api.get(`/matches/${id}`),

  /** Update a match's status (verified / rejected / claimed) */
  updateMatchStatus: (id, status) => api.patch(`/matches/${id}/status`, { status }),
};
