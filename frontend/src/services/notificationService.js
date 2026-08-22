import { api } from './api';

export const notificationService = {
  async getNotifications() {
    return await api.get('/api/notifications');
  },

  async markAsRead(id) {
    return await api.patch(`/api/notifications/${id}/read`);
  },

  async markAllAsRead() {
    return await api.patch('/api/notifications/read-all');
  }
};
