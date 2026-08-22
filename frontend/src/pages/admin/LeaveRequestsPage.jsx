import React, { useState, useEffect } from 'react';
import { leaveService } from '../../services/leaveService';
import { employeeService } from '../../services/employeeService';
import { motion, AnimatePresence } from 'framer-motion';

const LeaveRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters state
  const [status, setStatus] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit] = useState(15);

  // Review modal state
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [adminComment, setAdminComment] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);

  const fetchLeaveRequests = async () => {
    try {
      setLoading(true);
      const [leavesRes, deptRes] = await Promise.all([
        leaveService.getAllRequests({ status, departmentId, search, page, limit }),
        employeeService.getDepartments()
      ]);

      if (leavesRes.success) {
        setRequests(leavesRes.data.records);
        setTotal(leavesRes.data.total);
      }
      if (deptRes.success) {
        setDepartments(deptRes.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load leave requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaveRequests();
  }, [status, departmentId, search, page]);

  const handleFilterChange = () => {
    setPage(1);
  };

  const handleReviewSubmit = async (decision) => {
    if (!selectedRequest) return;
    setError('');
    
    try {
      setSubmitLoading(true);
      const res = await leaveService.reviewLeave(selectedRequest.id, {
        status: decision,
        adminComment: adminComment.trim() !== '' ? adminComment : null
      });

      if (res.success) {
        setSelectedRequest(null);
        setAdminComment('');
        fetchLeaveRequests();
      }
    } catch (err) {
      setError(err.message || 'Failed to process decision.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6 bg-card border border-border p-6 rounded-xl relative">
      <div className="border-b border-border pb-4 mb-4">
        <h2 className="text-base font-semibold text-primary-fg font-sans">Leave Management</h2>
        <p className="text-xs text-muted-fg mt-1">Review and decide on leave applications submitted by employees</p>
      </div>

      {error && (
        <div className="bg-error/10 border border-error/25 text-error px-4 py-2.5 rounded-lg text-xs font-medium">
          {error}
        </div>
      )}

      {/* Filters Row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs font-semibold">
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

        <div>
          <label htmlFor="status" className="block text-muted-fg mb-1">Decision Status</label>
          <select
            id="status"
            value={status}
            onChange={(e) => { setStatus(e.target.value); handleFilterChange(); }}
            className="w-full px-3 py-2 border border-border bg-primary-bg rounded-lg focus:outline-none"
          >
            <option value="">All Requests</option>
            <option value="PENDING">PENDING</option>
            <option value="APPROVED">APPROVED</option>
            <option value="REJECTED">REJECTED</option>
          </select>
        </div>

        <div className="flex flex-col justify-end">
          <button
            onClick={() => { setStatus(''); setDepartmentId(''); setSearch(''); setPage(1); }}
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
              <th className="px-6 py-3">Employee</th>
              <th className="px-6 py-3">Leave Type</th>
              <th className="px-6 py-3">Start Date</th>
              <th className="px-6 py-3">End Date</th>
              <th className="px-6 py-3">Reason</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-xs">
            {loading ? (
              <tr>
                <td colSpan="7" className="px-6 py-8 text-center text-muted-fg animate-pulse">
                  Loading requests...
                </td>
              </tr>
            ) : requests.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-6 py-8 text-center text-muted-fg">
                  No leave requests found.
                </td>
              </tr>
            ) : (
              requests.map((row) => (
                <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-primary-fg">{row.first_name} {row.last_name}</div>
                    <div className="text-[10px] text-muted-fg font-mono mt-0.5">{row.employee_code} ({row.department_name || '—'})</div>
                  </td>
                  <td className="px-6 py-4 font-semibold text-primary-fg">{row.leave_type_name}</td>
                  <td className="px-6 py-4 text-muted-fg">
                    {new Date(row.start_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
                  <td className="px-6 py-4 text-muted-fg">
                    {new Date(row.end_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
                  <td className="px-6 py-4 text-muted-fg max-w-xs truncate">{row.reason}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      row.status === 'APPROVED'
                        ? 'bg-success/15 text-success'
                        : row.status === 'PENDING'
                        ? 'bg-warning/15 text-warning'
                        : 'bg-error/15 text-error'
                    }`}>
                      {row.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {row.status === 'PENDING' ? (
                      <button
                        onClick={() => setSelectedRequest(row)}
                        className="text-xs font-bold text-primary-accent hover:text-primary-accentSecondary"
                      >
                        Review
                      </button>
                    ) : (
                      <span className="text-muted-fg italic">Reviewed</span>
                    )}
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

      {/* Decision Modal */}
      <AnimatePresence>
        {selectedRequest && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedRequest(null)}
              className="fixed inset-0 z-20 bg-primary-fg"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-0 m-auto max-w-md h-fit max-h-[90vh] bg-card border border-border rounded-xl shadow-md p-6 z-30 flex flex-col justify-between text-xs text-primary-fg"
            >
              <div>
                <h3 className="text-sm font-semibold mb-3">Review Leave Application</h3>
                <div className="bg-primary-bg p-3 border border-border/50 rounded-lg space-y-2 mb-4 leading-normal">
                  <p><strong>Employee:</strong> {selectedRequest.first_name} {selectedRequest.last_name} ({selectedRequest.employee_code})</p>
                  <p><strong>Leave Type:</strong> {selectedRequest.leave_type_name}</p>
                  <p><strong>Date Range:</strong> {new Date(selectedRequest.start_date).toLocaleDateString()} to {new Date(selectedRequest.end_date).toLocaleDateString()}</p>
                  <p><strong>Reason:</strong> "{selectedRequest.reason}"</p>
                </div>

                <div className="mb-4">
                  <label htmlFor="adminComment" className="block font-semibold mb-1">Decision Comments (Optional)</label>
                  <textarea
                    id="adminComment"
                    rows="3"
                    value={adminComment}
                    onChange={(e) => setAdminComment(e.target.value)}
                    disabled={submitLoading}
                    className="w-full px-3 py-2 border border-border bg-primary-bg rounded-lg focus:outline-none"
                    placeholder="Enter approval/rejection comments..."
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 border-t border-border pt-4">
                <button
                  onClick={() => setSelectedRequest(null)}
                  disabled={submitLoading}
                  className="px-3 py-2 border border-border rounded-lg hover:bg-muted font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleReviewSubmit('REJECTED')}
                  disabled={submitLoading}
                  className="px-3 py-2 border border-transparent rounded-lg text-white bg-error hover:bg-error/90 font-bold shadow-sm transition-colors"
                >
                  Reject
                </button>
                <button
                  onClick={() => handleReviewSubmit('APPROVED')}
                  disabled={submitLoading}
                  className="px-3 py-2 border border-transparent rounded-lg text-white bg-success hover:bg-success/90 font-bold shadow-sm transition-colors"
                >
                  Approve
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LeaveRequestsPage;
