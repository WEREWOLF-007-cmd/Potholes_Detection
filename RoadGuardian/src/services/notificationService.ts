import apiService from './apiService';

export interface NotificationRecord {
  _id: string;
  title: string;
  body: string;
  type: 'alert' | 'info' | 'success';
  isRead: boolean;
  createdAt: string;
}

export const notificationService = {
  async getNotifications(): Promise<{ success: boolean; unreadCount: number; notifications: NotificationRecord[] }> {
    const res = await apiService.get('/notifications');
    return res.data;
  },

  async markAsRead(id: string) {
    const res = await apiService.put(`/notifications/${id}/read`);
    return res.data;
  },

  async markAllAsRead() {
    const res = await apiService.put('/notifications/read-all');
    return res.data;
  },
};
