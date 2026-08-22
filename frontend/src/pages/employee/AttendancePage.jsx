import React, { useState, useEffect } from 'react';
import { attendanceService } from '../../services/attendanceService';
import { motion } from 'framer-motion';

const AttendancePage = () => {
  const [records, setRecords] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(15);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAttendanceHistory = async () => {
    try {
      setLoading(true);
      const res = await attendanceService.getMeHistory(page, limit);
      if (res.success) {
        setRecords(res.data.records);
        setTotal(res.data.total);
      }
    } catch (err) {
      setError(err.message || 'Failed to load attendance history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendanceHistory();
  }, [page]);

  if (loading && page === 1) {
    return (
      <div className="space-y-6">
        <div className="h-10 skeleton rounded-lg"></div>
        <div className="h-64 skeleton rounded-xl"></div>
      </div>
    );
  }

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6 bg-card border border-border p-6 rounded-xl">
      <div>
        <h2 className="text-base font-semibold text-primary-fg font-sans">My Attendance Logs</h2>
        <p className="text-xs text-muted-fg mt-1">Review your daily log times and status</p>
      </div>

      {error && (
        <div className="bg-error/10 border border-error/25 text-error px-4 py-2.5 rounded-lg text-xs font-medium">
          {error}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border text-left">
          <thead>
            <tr className="text-xs font-semibold text-muted-fg uppercase tracking-wider bg-primary-bg">
              <th className="px-6 py-3">Date</th>
              <th className="px-6 py-3">Check In</th>
              <th className="px-6 py-3">Check Out</th>
              <th className="px-6 py-3">Working Hours</th>
              <th className="px-6 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-xs">
            {records.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-8 text-center text-muted-fg">
                  No attendance history found.
                </td>
              </tr>
            ) : (
              records.map((row) => (
                <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4 font-medium text-primary-fg">
                    {new Date(row.attendance_date).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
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

      {/* Pagination Controls */}
      {totalPages > 1 && (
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

export default AttendancePage;
