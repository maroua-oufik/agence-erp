import api from './api';

export const notificationService = {
  getAll: (onlyUnread) => api.get('/notifications', { params: { onlyUnread } }),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
};
