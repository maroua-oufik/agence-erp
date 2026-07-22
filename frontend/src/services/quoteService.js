import api from './api';

export const quoteService = {
  getAll: (params) => api.get('/quotes', { params }),
  getOne: (id) => api.get(`/quotes/${id}`),
  create: (data) => api.post('/quotes', data),
  update: (id, data) => api.put(`/quotes/${id}`, data),
  updateStatut: (id, statut) => api.patch(`/quotes/${id}/statut`, { statut }),
  remove: (id) => api.delete(`/quotes/${id}`),
  pdfUrl: (id) => `${api.defaults.baseURL}/quotes/${id}/pdf`,
};
