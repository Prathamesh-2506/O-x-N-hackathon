import { api } from './api';

export const employeeService = {
  async getProfile(id) {
    return await api.get(`/api/employees/${id}`);
  },

  async updateProfile(id, data) {
    return await api.patch(`/api/employees/${id}`, data);
  },

  async getAllEmployees({ search, departmentId, status, page = 1, limit = 20 }) {
    let url = `/api/employees?page=${page}&limit=${limit}`;
    if (departmentId) url += `&departmentId=${departmentId}`;
    if (status) url += `&status=${status}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    return await api.get(url);
  },

  async getDepartments() {
    return await api.get('/api/departments');
  }
};
