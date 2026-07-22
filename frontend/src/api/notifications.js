import api from './client';

export const listNotifications = () => api.get('/notifications').then((r) => r.data);
export const markRead = (id) => api.patch(`/notifications/${id}/read`).then((r) => r.data);
export const markAllRead = () => api.post('/notifications/read-all').then((r) => r.data);
export const removeNotification = (id) => api.delete(`/notifications/${id}`).then((r) => r.data);
