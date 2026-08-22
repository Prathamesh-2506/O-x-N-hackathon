import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { employeeService } from '../../services/employeeService';
import { motion } from 'framer-motion';

const EmployeesPage = () => {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters state
  const [search, setSearch] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [limit] = useState(15);

  const fetchEmployeesData = async () => {
    try {
      setLoading(true);
      const [empRes, deptRes] = await Promise.all([
        employeeService.getAllEmployees({ search, departmentId, status, page, limit }),
        employeeService.getDepartments()
      ]);

      if (empRes.success) {
        setEmployees(empRes.data.employees);
        setTotal(empRes.data.total);
      }
      if (deptRes.success) {
        setDepartments(deptRes.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load employees list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployeesData();
  }, [search, departmentId, status, page]);

  const handleFilterChange = () => {
    setPage(1);
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6 bg-card border border-border p-6 rounded-xl">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-border pb-4 mb-4">
        <div>
          <h2 className="text-base font-semibold text-primary-fg font-sans">Employee Directory</h2>
          <p className="text-xs text-muted-fg mt-1">Manage and view profile specifications for all users</p>
        </div>
        <Link
          to="/register"
          className="mt-2 sm:mt-0 px-3 py-1.5 bg-primary-accent text-white text-xs font-bold rounded-lg hover:bg-primary-accentSecondary transition-all text-center"
        >
          Add New Employee
        </Link>
      </div>

      {error && (
        <div className="bg-error/10 border border-error/25 text-error px-4 py-2.5 rounded-lg text-xs font-medium">
          {error}
        </div>
      )}

      {/* Filters Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-semibold">
        <div>
          <label htmlFor="search" className="block text-muted-fg mb-1">Search Name / Code</label>
          <input
            id="search"
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); handleFilterChange(); }}
            placeholder="Search..."
            className="w-full px-3 py-2 border border-border bg-primary-bg rounded-lg focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="dept" className="block text-muted-fg mb-1">Department</label>
          <select
            id="dept"
            value={departmentId}
            onChange={(e) => { setDepartmentId(e.target.value); handleFilterChange(); }}
            className="w-full px-3 py-2 border border-border bg-primary-bg rounded-lg focus:outline-none"
          >
            <option value="">All Departments</option>
            {departments.map(d => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="status" className="block text-muted-fg mb-1">Status</label>
          <select
            id="status"
            value={status}
            onChange={(e) => { setStatus(e.target.value); handleFilterChange(); }}
            className="w-full px-3 py-2 border border-border bg-primary-bg rounded-lg focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
            <option value="SUSPENDED">SUSPENDED</option>
          </select>
        </div>
      </div>

      {/* Employee Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border text-left">
          <thead>
            <tr className="text-xs font-semibold text-muted-fg uppercase tracking-wider bg-primary-bg">
              <th className="px-6 py-3">Code</th>
              <th className="px-6 py-3">Name</th>
              <th className="px-6 py-3">Department</th>
              <th className="px-6 py-3">Designation</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-xs">
            {loading ? (
              <tr>
                <td colSpan="6" className="px-6 py-8 text-center text-muted-fg animate-pulse">
                  Loading directory...
                </td>
              </tr>
            ) : employees.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-8 text-center text-muted-fg">
                  No employees match your search criteria.
                </td>
              </tr>
            ) : (
              employees.map((row) => (
                <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4 font-mono font-bold text-primary-fg">{row.employee_code}</td>
                  <td className="px-6 py-4 font-medium text-primary-fg">
                    {row.first_name} {row.last_name}
                  </td>
                  <td className="px-6 py-4 text-muted-fg">{row.department_name || '—'}</td>
                  <td className="px-6 py-4 text-muted-fg">{row.designation}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      row.user_status === 'ACTIVE'
                        ? 'bg-success/15 text-success'
                        : row.user_status === 'INACTIVE'
                        ? 'bg-muted-fg/20 text-muted-fg'
                        : 'bg-error/15 text-error'
                    }`}>
                      {row.user_status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <Link
                      to={`/profile/${row.id}`}
                      className="text-xs font-bold text-primary-accent hover:text-primary-accentSecondary transition-colors"
                    >
                      View Profile
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="flex justify-between items-center border-t border-border pt-4">
          <button
            onClick={() => setPage(p => Math.max(p - 1, 1))}
            disabled={page === 1}
            className="px-3 py-1.5 border border-border text-xs font-semibold rounded-lg hover:bg-muted disabled:opacity-50 disabled:pointer-events-none transition-colors"
          >
            Previous
          </button>
          <span className="text-xs text-muted-fg font-medium">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage(p => Math.min(p + 1, totalPages))}
            disabled={page === totalPages}
            className="px-3 py-1.5 border border-border text-xs font-semibold rounded-lg hover:bg-muted disabled:opacity-50 disabled:pointer-events-none transition-colors"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default EmployeesPage;
