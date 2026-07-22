import api from './client';

export const listFiles = (params) => api.get('/files', { params }).then((r) => r.data);
export const getStats = () => api.get('/files/stats').then((r) => r.data);
export const getRecommendations = () => api.get('/files/recommendations').then((r) => r.data);
export const smartSearch = (q) => api.get('/files/search', { params: { q } }).then((r) => r.data);

export const uploadFiles = (files, { folderId, onUploadProgress, signal } = {}) => {
  const form = new FormData();
  files.forEach((f) => form.append('files', f));
  if (folderId) form.append('folderId', folderId);
  return api
    .post('/files', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
      signal,
    })
    .then((r) => r.data);
};

export const updateFile = (id, patch) => api.patch(`/files/${id}`, patch).then((r) => r.data);
export const deleteFile = (id, hard = false) =>
  api.delete(`/files/${id}`, { params: { hard } }).then((r) => r.data);
export const downloadFile = (id) => api.get(`/files/${id}/download`).then((r) => r.data);
export const getFile = (id) => api.get(`/files/${id}`).then((r) => r.data);
