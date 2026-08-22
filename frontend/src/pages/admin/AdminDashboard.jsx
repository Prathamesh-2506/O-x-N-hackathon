import React, { useState, useEffect } from 'react';
import { dashboardService } from '../../services/dashboardService';
import { motion } from 'framer-motion';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAdminDashboard = async () => {
    try {
      setLoading(true);
      const res = await dashboardService.getAdminData();
      if (res.success) {
        setData(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminDashboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-28 skeleton rounded-xl"></div>
          ))}
        </div>
        <div className="h-96 skeleton rounded-xl"></div>
      </div>
    );
  }

  const { stats, recentActivities } = data || {};

  return (
    <div className="space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 text-xs font-semibold">
        <div className="bg-card border border-border p-4 rounded-xl text-center flex flex-col justify-center">
          <span className="text-2xl font-bold text-primary-fg font-serif">{stats?.totalEmployees || 0}</span>
          <p className="text-[10px] text-muted-fg font-medium mt-1 uppercase">Total Staff</p>
        </div>

        <div className="bg-card border border-border p-4 rounded-xl text-center flex flex-col justify-center">
          <span className="text-2xl font-bold text-success font-serif">{stats?.presentToday || 0}</span>
          <p className="text-[10px] text-muted-fg font-medium mt-1 uppercase">Present Today</p>
        </div>

        <div className="bg-card border border-border p-4 rounded-xl text-center flex flex-col justify-center">
          <span className="text-2xl font-bold text-primary-accent font-serif">{stats?.onLeaveToday || 0}</span>
          <p className="text-[10px] text-muted-fg font-medium mt-1 uppercase">On Leave</p>
        </div>

        <div className="bg-card border border-border p-4 rounded-xl text-center flex flex-col justify-center">
          <span className="text-2xl font-bold text-error font-serif">{stats?.absentToday || 0}</span>
          <p className="text-[10px] text-muted-fg font-medium mt-1 uppercase">Absent Today</p>
        </div>

        <div className="bg-card border border-border p-4 rounded-xl text-center flex flex-col justify-center col-span-2 sm:col-span-1">
          <span className="text-2xl font-bold text-warning font-serif">{stats?.pendingLeaves || 0}</span>
          <p className="text-[10px] text-muted-fg font-medium mt-1 uppercase">Pending Leaves</p>
        </div>
      </div>

      {/* Main Grid: Activity Logs */}
      <div className="bg-card border border-border p-6 rounded-xl">
        <h3 className="text-sm font-semibold text-primary-fg mb-4">Security & Operation Audit Logs</h3>
        <div className="divide-y divide-border/60">
          {recentActivities?.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted-fg">No recent activities found.</p>
          ) : (
            recentActivities?.map((log) => {
              const formattedDate = new Date(log.created_at).toLocaleString([], {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              });

              return (
                <div key={log.id} className="py-3.5 flex flex-col sm:flex-row justify-between sm:items-center text-xs">
                  <div className="flex items-start space-x-2">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold mt-0.5 ${
                      log.action.includes('APPLY') || log.action.includes('REGISTER')
                        ? 'bg-info/10 text-info'
                        : log.action.includes('APPROVE') || log.action.includes('CHECK_IN')
                        ? 'bg-success/10 text-success'
                        : log.action.includes('REJECT')
                        ? 'bg-error/10 text-error'
                        : 'bg-muted-fg/10 text-muted-fg'
                    }`}>
                      {log.action}
                    </span>
                    <div className="flex flex-col">
                      <span className="font-semibold text-primary-fg">
                        User: {log.user_email || 'System'}
                      </span>
                      <p className="text-[10px] text-muted-fg mt-0.5">
                        Entity: {log.entity_type} {log.entity_id ? `(${log.entity_id.substring(0, 8)})` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="mt-2 sm:mt-0 text-right flex flex-col items-end">
                    <span className="text-muted-fg font-medium">{formattedDate}</span>
                    <span className="text-[9px] text-muted-fg mt-0.5 font-mono">
                      IP: {log.ip_address || '—'}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
