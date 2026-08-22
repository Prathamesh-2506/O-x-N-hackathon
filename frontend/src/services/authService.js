import { api } from './api';

export const authService = {
  async login(email, password) {
    return await api.post('/api/auth/login', { email, password });
  },

  async register(data) {
    return await api.post('/api/auth/register', data);
  },

  async logout() {
    return await api.post('/api/auth/logout');
  },

  async me() {
    return await api.get('/api/auth/me');
  }
};
