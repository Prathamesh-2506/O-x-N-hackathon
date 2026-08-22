import { api } from './api';

export const dashboardService = {
  async getEmployeeData() {
    return await api.get('/api/dashboard/employee');
  },

  async getAdminData() {
    return await api.get('/api/dashboard/admin');
  },

  async getAuditLogs(page = 1, limit = 20) {
    return await api.get(`/api/audit-logs?page=${page}&limit=${limit}`);
  }
};
