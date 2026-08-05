import api from './client';

export const foldersApi = {
  list: (flat = false) => api.get('/folders', { params: { flat: flat ? 1 : 0 } }),
  create: (payload) => api.post('/folders', payload),
  update: (id, payload) => api.put(`/folders/${id}`, payload),
  remove: (id) => api.delete(`/folders/${id}`),
};

export const tagsApi = {
  list: () => api.get('/tags'),
  create: (payload) => api.post('/tags', payload),
  update: (id, payload) => api.put(`/tags/${id}`, payload),
  remove: (id) => api.delete(`/tags/${id}`),
};

export const sharesApi = {
  withMe: () => api.get('/shares/with-me'),
  byMe: () => api.get('/shares/by-me'),
  updatePermission: (id, permission) => api.put(`/shares/${id}`, { permission }),
  revoke: (id) => api.delete(`/shares/${id}`),
};

export const notificationsApi = {
  list: () => api.get('/notifications'),
  unreadCount: () => api.get('/notifications/unread-count'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
};

export const dashboardApi = {
  get: () => api.get('/dashboard'),
};

export const adminApi = {
  stats: () => api.get('/admin/stats'),
  users: (params) => api.get('/admin/users', { params }),
  updateUser: (id, payload) => api.put(`/admin/users/${id}`, payload),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  storage: () => api.get('/admin/storage'),
  logs: (params) => api.get('/admin/logs', { params }),
};
