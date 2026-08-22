import React, { useState, useEffect } from 'react';
import { attendanceService } from '../../services/attendanceService';
import { employeeService } from '../../services/employeeService';
import { motion } from 'framer-motion';

const AttendanceMonitor = () => {
  const [records, setRecords] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters state
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]); // Default to today
  const [departmentId, setDepartmentId] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit] = useState(15);

  const fetchAttendanceMonitorData = async () => {
    try {
      setLoading(true);
      const [attRes, deptRes] = await Promise.all([
        attendanceService.getAllAttendance({ date, departmentId, search, page, limit }),
        employeeService.getDepartments()
      ]);

      if (attRes.success) {
        setRecords(attRes.data.records);
        setTotal(attRes.data.total);
      }
      if (deptRes.success) {
        setDepartments(deptRes.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load attendance logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendanceMonitorData();
  }, [date, departmentId, search, page]);

  const handleFilterChange = () => {
    setPage(1);
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6 bg-card border border-border p-6 rounded-xl">
      <div className="border-b border-border pb-4 mb-4">
        <h2 className="text-base font-semibold text-primary-fg font-sans">Attendance Monitoring</h2>
        <p className="text-xs text-muted-fg mt-1">Review check-in/out stamps and daily hours for all employees</p>
      </div>

      {error && (
        <div className="bg-error/10 border border-error/25 text-error px-4 py-2.5 rounded-lg text-xs font-medium">
          {error}
        </div>
      )}

      {/* Filters Row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs font-semibold">
        <div>
          <label htmlFor="date" className="block text-muted-fg mb-1">Select Date</label>
          <input
            id="date"
            type="date"
            value={date}
            onChange={(e) => { setDate(e.target.value); handleFilterChange(); }}
            className="w-full px-3 py-2 border border-border bg-primary-bg rounded-lg focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="search" className="block text-muted-fg mb-1">Search Employee</label>
          <input
            id="search"
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); handleFilterChange(); }}
            placeholder="Name or Code..."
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

        <div className="flex flex-col justify-end">
          <button
            onClick={() => { setDate(''); setDepartmentId(''); setSearch(''); setPage(1); }}
            className="w-full py-2 border border-border bg-primary-bg hover:bg-muted text-muted-fg font-semibold rounded-lg transition-colors"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border text-left">
          <thead>
            <tr className="text-xs font-semibold text-muted-fg uppercase tracking-wider bg-primary-bg">
              <th className="px-6 py-3">Code</th>
              <th className="px-6 py-3">Employee</th>
              <th className="px-6 py-3">Department</th>
              <th className="px-6 py-3">Check In</th>
              <th className="px-6 py-3">Check Out</th>
              <th className="px-6 py-3">Total Hours</th>
              <th className="px-6 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-xs">
            {loading ? (
              <tr>
                <td colSpan="7" className="px-6 py-8 text-center text-muted-fg animate-pulse">
                  Loading attendance records...
                </td>
              </tr>
            ) : records.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-6 py-8 text-center text-muted-fg">
                  No attendance records found for this query.
                </td>
              </tr>
            ) : (
              records.map((row) => (
                <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4 font-mono font-bold text-primary-fg">{row.employee_code}</td>
                  <td className="px-6 py-4 font-medium text-primary-fg">
                    {row.first_name} {row.last_name}
                  </td>
                  <td className="px-6 py-4 text-muted-fg">{row.department_name || '—'}</td>
                  <td className="px-6 py-4 text-muted-fg">
                    {new Date(row.check_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="px-6 py-4 text-muted-fg">
                    {row.check_out
                      ? new Date(row.check_out).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      : '—'}
                  </td>
                  <td className="px-6 py-4 text-primary-fg font-mono">
                    {row.total_hours ? `${row.total_hours} hrs` : '—'}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      row.status === 'PRESENT'
                        ? 'bg-success/15 text-success'
                        : row.status === 'HALF_DAY'
                        ? 'bg-warning/15 text-warning'
                        : 'bg-error/15 text-error'
                    }`}>
                      {row.status}
                    </span>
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

export default AttendanceMonitor;
