import api from './client';

export const notesApi = {
  list: (params) => api.get('/notes', { params }),
  get: (id) => api.get(`/notes/${id}`),
  create: (payload) => api.post('/notes', payload),
  update: (id, payload) => api.put(`/notes/${id}`, payload),
  remove: (id) => api.delete(`/notes/${id}`),
  archive: (id) => api.post(`/notes/${id}/archive`),
  unarchive: (id) => api.post(`/notes/${id}/unarchive`),
  restore: (id) => api.post(`/notes/${id}/restore`),
  togglePin: (id) => api.post(`/notes/${id}/pin`),
  toggleFavorite: (id) => api.post(`/notes/${id}/favorite`),
  duplicate: (id) => api.post(`/notes/${id}/duplicate`),
  move: (id, folderId) => api.post(`/notes/${id}/move`, { folder_id: folderId }),
  uploadImage: (id, file) => {
    const form = new FormData();
    form.append('image', file);
    return api.post(`/notes/${id}/upload-image`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  share: (id, payload) => api.post(`/notes/${id}/share`, payload),
  createShareLink: (id) => api.post(`/notes/${id}/share-link`),
  revokeShareLink: (id) => api.delete(`/notes/${id}/share-link`),
};

export const sharedApi = {
  get: (token) => api.get(`/shared/${token}`),
};
