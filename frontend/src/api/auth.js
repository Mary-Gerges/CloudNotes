import api from './client';

export const authApi = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  refresh: (refreshToken) => api.post('/auth/refresh', { refresh_token: refreshToken }),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (payload) => api.post('/auth/reset-password', payload),
};

export const usersApi = {
  profile: () => api.get('/users/profile'),
  updateProfile: (payload) => api.put('/users/profile', payload),
  changePassword: (payload) => api.put('/users/password', payload),
  uploadAvatar: (file) => {
    const form = new FormData();
    form.append('avatar', file);
    return api.post('/users/avatar', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};
