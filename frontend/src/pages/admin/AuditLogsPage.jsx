import React, { useState, useEffect } from 'react';
import { dashboardService } from '../../services/dashboardService';
import { motion } from 'framer-motion';

const AuditLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      const res = await dashboardService.getAuditLogs(page, limit);
      if (res.success) {
        setLogs(res.data.logs);
        setTotal(res.data.total);
      }
    } catch (err) {
      setError(err.message || 'Failed to load audit logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, [page]);

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6 bg-card border border-border p-6 rounded-xl">
      <div className="border-b border-border pb-4 mb-4">
        <h2 className="text-base font-semibold text-primary-fg font-sans">System Audit Trails</h2>
        <p className="text-xs text-muted-fg mt-1">Review chronological operations, security logins, and modifications in Dayflow</p>
      </div>

      {error && (
        <div className="bg-error/10 border border-error/25 text-error px-4 py-2.5 rounded-lg text-xs font-medium">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border text-left">
          <thead>
            <tr className="text-xs font-semibold text-muted-fg uppercase tracking-wider bg-primary-bg">
              <th className="px-6 py-3">Timestamp</th>
              <th className="px-6 py-3">User Email</th>
              <th className="px-6 py-3">Action</th>
              <th className="px-6 py-3">Entity Type</th>
              <th className="px-6 py-3">Entity ID</th>
              <th className="px-6 py-3">Details / Metadata</th>
              <th className="px-6 py-3">IP / Agent</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-xs">
            {loading ? (
              <tr>
                <td colSpan="7" className="px-6 py-8 text-center text-muted-fg animate-pulse">
                  Loading audit logs...
                </td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-6 py-8 text-center text-muted-fg">
                  No audit logs found in system.
                </td>
              </tr>
            ) : (
              logs.map((row) => {
                const formattedDate = new Date(row.created_at).toLocaleString([], {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit'
                });

                return (
                  <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 font-mono text-muted-fg whitespace-nowrap">{formattedDate}</td>
                    <td className="px-6 py-4 font-semibold text-primary-fg">{row.user_email || 'System'}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        row.action.includes('APPLY') || row.action.includes('REGISTER')
                          ? 'bg-info/15 text-info'
                          : row.action.includes('APPROVE') || row.action.includes('CHECK_IN')
                          ? 'bg-success/15 text-success'
                          : row.action.includes('REJECT')
                          ? 'bg-error/15 text-error'
                          : 'bg-muted-fg/20 text-muted-fg'
                      }`}>
                        {row.action}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-muted-fg">{row.entity_type}</td>
                    <td className="px-6 py-4 font-mono text-muted-fg">{row.entity_id ? row.entity_id.substring(0, 8) : '—'}</td>
                    <td className="px-6 py-4 text-muted-fg max-w-xs truncate" title={JSON.stringify(row.metadata)}>
                      {row.metadata ? JSON.stringify(row.metadata) : '—'}
                    </td>
                    <td className="px-6 py-4 text-muted-fg whitespace-nowrap">
                      <div>IP: {row.ip_address || '—'}</div>
                      <div className="text-[10px] truncate max-w-[150px]" title={row.user_agent}>{row.user_agent || '—'}</div>
                    </td>
                  </tr>
                );
              })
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

export default AuditLogsPage;
