import api from './api';

export const userService = {
  getAll: () => api.get('/users'),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  resetPassword: (id, password) => api.put(`/users/${id}/reset-password`, { password }),
  remove: (id) => api.delete(`/users/${id}`),
};
