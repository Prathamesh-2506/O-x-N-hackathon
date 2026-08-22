import { api } from './api';

export const payrollService = {
  async getMeSalary() {
    return await api.get('/api/payroll/me');
  },

  async getSalaryByEmployeeId(employeeId) {
    return await api.get(`/api/payroll/employee/${employeeId}`);
  },

  async updateSalary(employeeId, { basicSalary, allowances, deductions }) {
    return await api.patch(`/api/payroll/${employeeId}`, { basicSalary, allowances, deductions });
  },

  async getAllSalaries({ search, departmentId, page = 1, limit = 20 }) {
    let url = `/api/payroll?page=${page}&limit=${limit}`;
    if (departmentId) url += `&departmentId=${departmentId}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    return await api.get(url);
  }
};
