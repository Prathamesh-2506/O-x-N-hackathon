import { api } from './api';

export const attendanceService = {
  async checkIn() {
    return await api.post('/api/attendance/check-in');
  },

  async checkOut() {
    return await api.post('/api/attendance/check-out');
  },

  async getTodayStatus() {
    return await api.get('/api/attendance/status/today');
  },

  async getMeHistory(page = 1, limit = 20) {
    return await api.get(`/api/attendance/me?page=${page}&limit=${limit}`);
  },

  async getAllAttendance({ date, departmentId, search, page = 1, limit = 20 }) {
    let url = `/api/attendance?page=${page}&limit=${limit}`;
    if (date) url += `&date=${date}`;
    if (departmentId) url += `&departmentId=${departmentId}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    return await api.get(url);
  }
};
