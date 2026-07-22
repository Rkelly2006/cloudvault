import api from './client';

export const listFolders = (parent = null) =>
  api.get('/folders', { params: { parent: parent || 'null' } }).then((r) => r.data);
export const createFolder = (data) => api.post('/folders', data).then((r) => r.data);
export const getFolder = (id) => api.get(`/folders/${id}`).then((r) => r.data);
export const updateFolder = (id, patch) => api.patch(`/folders/${id}`, patch).then((r) => r.data);
export const deleteFolder = (id) => api.delete(`/folders/${id}`).then((r) => r.data);
