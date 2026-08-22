import { api } from './api';

export const leaveService = {
  async getLeaveTypes() {
    return await api.get('/api/leaves/types');
  },

  async applyLeave({ leaveTypeId, startDate, endDate, reason }) {
    return await api.post('/api/leaves', { leaveTypeId, startDate, endDate, reason });
  },

  async getMeLeaves() {
    return await api.get('/api/leaves/me');
  },

  async getAllRequests({ status, departmentId, search, page = 1, limit = 20 }) {
    let url = `/api/leaves?page=${page}&limit=${limit}`;
    if (status) url += `&status=${status}`;
    if (departmentId) url += `&departmentId=${departmentId}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    return await api.get(url);
  },

  async reviewLeave(id, { status, adminComment }) {
    return await api.patch(`/api/leaves/${id}/review`, { status, adminComment });
  }
};
