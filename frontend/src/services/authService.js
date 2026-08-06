import api from '../api/axios';

export const authService = {
  register: (data) => api.post('/customer/register', data),
  login: (data) => api.post('/login', data),
  logout: () => api.post('/logout'),
  forgotPassword: (email) => api.post('/forgot-password', { email }),
  getProfile: () => api.get('/customer/profile'),
  updateProfile: (data) => api.put('/customer/profile', data),
};
