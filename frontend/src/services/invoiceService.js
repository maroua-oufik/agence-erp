import api from './api';

export const invoiceService = {
  getAll: (params) => api.get('/invoices', { params }),
  getOne: (id) => api.get(`/invoices/${id}`),
  create: (data) => api.post('/invoices', data),
  createFromQuote: (quoteId, data) => api.post(`/invoices/from-quote/${quoteId}`, data),
  update: (id, data) => api.put(`/invoices/${id}`, data),
  updateStatut: (id, statut) => api.patch(`/invoices/${id}/statut`, { statut }),
  remove: (id) => api.delete(`/invoices/${id}`),
  pdfUrl: (id) => `${api.defaults.baseURL}/invoices/${id}/pdf`,
};
