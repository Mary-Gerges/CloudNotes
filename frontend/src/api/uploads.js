import api from './client';

export const uploadsApi = {
  uploadImage: (file) => {
    const form = new FormData();
    form.append('image', file);
    return api.post('/uploads/images', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};
