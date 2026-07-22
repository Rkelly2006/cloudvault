import api from './client';

export const createShare = (data) => api.post('/shares', data).then((r) => r.data);
export const listMyShares = () => api.get('/shares/mine').then((r) => r.data);
export const listSharedWithMe = () => api.get('/shares/shared-with-me').then((r) => r.data);
export const updateShare = (id, patch) => api.patch(`/shares/${id}`, patch).then((r) => r.data);
export const revokeShare = (id) => api.delete(`/shares/${id}`).then((r) => r.data);
export const getPublicShare = (token) => api.get(`/shares/public/${token}`).then((r) => r.data);
