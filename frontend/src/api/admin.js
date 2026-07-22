import api from './client';

export const adminOverview = () => api.get('/admin/overview').then((r) => r.data);
export const adminListUsers = (params) => api.get('/admin/users', { params }).then((r) => r.data);
export const adminUpdateUser = (id, patch) =>
  api.patch(`/admin/users/${id}`, patch).then((r) => r.data);
export const adminDeleteUser = (id) => api.delete(`/admin/users/${id}`).then((r) => r.data);
export const adminListFiles = (params) => api.get('/admin/files', { params }).then((r) => r.data);
export const adminActivity = (params) => api.get('/admin/activity', { params }).then((r) => r.data);
