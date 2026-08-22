import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { dashboardService } from '../../services/dashboardService';
import { attendanceService } from '../../services/attendanceService';
import { motion } from 'framer-motion';

const EmployeeDashboard = () => {
  const { employee } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await dashboardService.getEmployeeData();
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
    fetchDashboardData();
    // Update clock every second
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleCheckIn = async () => {
    setError('');
    setSuccess('');
    try {
      setActionLoading(true);
      const res = await attendanceService.checkIn();
      if (res.success) {
        setSuccess('Successfully checked in!');
        fetchDashboardData();
      }
    } catch (err) {
      setError(err.message || 'Check-in failed.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setError('');
    setSuccess('');
    try {
      setActionLoading(true);
      const res = await attendanceService.checkOut();
      if (res.success) {
        setSuccess('Successfully checked out! Great work today.');
        fetchDashboardData();
      }
    } catch (err) {
      setError(err.message || 'Checkout failed.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-20 skeleton rounded-xl"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-44 skeleton rounded-xl"></div>
          <div className="h-44 skeleton rounded-xl col-span-2"></div>
        </div>
        <div className="h-64 skeleton rounded-xl"></div>
      </div>
    );
  }

  const { todayAttendance, leavesSummary, recentAttendance, recentNotifications } = data || {};
  const isCheckedIn = !!todayAttendance;
  const isCheckedOut = todayAttendance && !!todayAttendance.checkOut;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-card border border-border p-6 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h2 className="text-xl font-semibold text-primary-fg font-sans">
            Welcome back, {employee?.first_name}!
          </h2>
          <p className="text-xs text-muted-fg mt-1">
            {employee?.designation} — {employee?.employee_code}
          </p>
        </div>
        <div className="mt-4 md:mt-0 bg-primary-bg px-4 py-2 border border-border rounded-lg text-right">
          <span className="font-mono text-sm font-bold text-primary-fg">
            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
          <p className="text-[10px] text-muted-fg mt-0.5">
            {currentTime.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}
          </p>
        </div>
      </div>

      {/* Alert Feedbacks */}
      {error && (
        <div className="bg-error/10 border border-error/25 text-error px-4 py-3 rounded-lg text-xs font-medium">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-success/10 border border-success/25 text-success px-4 py-3 rounded-lg text-xs font-medium">
          {success}
        </div>
      )}

      {/* Actions and Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance Widget */}
        <div className="bg-card border border-border p-6 rounded-xl flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-primary-fg mb-4">Daily Attendance</h3>
            <div className="flex flex-col items-center py-4 bg-primary-bg rounded-lg border border-border/50 mb-6">
              <span className="text-xs text-muted-fg font-medium">Status Today</span>
              <span className={`text-base font-bold mt-1 ${isCheckedOut ? 'text-muted-fg' : isCheckedIn ? 'text-success' : 'text-warning'}`}>
                {isCheckedOut ? 'Completed' : isCheckedIn ? 'Active (Checked In)' : 'Not Checked In'}
              </span>
              {isCheckedIn && (
                <span className="text-[10px] text-muted-fg mt-2">
                  Check-in: {new Date(todayAttendance.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
              {isCheckedOut && (
                <span className="text-[10px] text-muted-fg mt-1">
                  Check-out: {new Date(todayAttendance.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={handleCheckIn}
              disabled={isCheckedIn || actionLoading}
              className="py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-xs font-bold text-white bg-success hover:bg-success/90 transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
            >
              Check In
            </button>
            <button
              onClick={handleCheckOut}
              disabled={!isCheckedIn || isCheckedOut || actionLoading}
              className="py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-xs font-bold text-white bg-primary-accent hover:bg-primary-accentSecondary transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
            >
              Check Out
            </button>
          </div>
        </div>

        {/* Leaves & Metrics Summary */}
        <div className="bg-card border border-border p-6 rounded-xl col-span-1 lg:col-span-2">
          <h3 className="text-sm font-semibold text-primary-fg mb-4">Leaves & Attendance Summary</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-primary-bg p-4 border border-border/50 rounded-lg text-center">
              <span className="text-2xl font-bold text-primary-accent font-serif">
                {leavesSummary?.approved || 0}
              </span>
              <p className="text-[10px] text-muted-fg font-medium mt-1 uppercase">Approved Leaves</p>
            </div>
            <div className="bg-primary-bg p-4 border border-border/50 rounded-lg text-center">
              <span className="text-2xl font-bold text-warning font-serif">
                {leavesSummary?.pending || 0}
              </span>
              <p className="text-[10px] text-muted-fg font-medium mt-1 uppercase">Pending Leaves</p>
            </div>
            <div className="bg-primary-bg p-4 border border-border/50 rounded-lg text-center">
              <span className="text-2xl font-bold text-success font-serif">
                {recentAttendance?.length || 0}
              </span>
              <p className="text-[10px] text-muted-fg font-medium mt-1 uppercase">Days Logged</p>
            </div>
            <div className="bg-primary-bg p-4 border border-border/50 rounded-lg text-center">
              <span className="text-2xl font-bold text-primary-fg font-serif">
                {todayAttendance?.totalHours || '0.00'}
              </span>
              <p className="text-[10px] text-muted-fg font-medium mt-1 uppercase">Hours Today</p>
            </div>
          </div>

          <div className="mt-6 border-t border-border pt-4">
            <h4 className="text-xs font-semibold text-primary-fg mb-3">Recent Notifications</h4>
            <div className="space-y-3">
              {recentNotifications?.length === 0 ? (
                <p className="text-xs text-muted-fg">No recent notifications.</p>
              ) : (
                recentNotifications?.slice(0, 3).map((n) => (
                  <div key={n.id} className="text-xs flex items-start space-x-2 bg-primary-bg p-2.5 rounded-lg border border-border/30">
                    <span className={`w-2 h-2 rounded-full mt-1.5 ${!n.is_read ? 'bg-primary-accent' : 'bg-muted-fg/30'}`} />
                    <div className="flex-1">
                      <span className="font-semibold text-primary-fg">{n.title}</span>
                      <p className="text-[11px] text-muted-fg mt-0.5">{n.message}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Attendance Table */}
      <div className="bg-card border border-border p-6 rounded-xl">
        <h3 className="text-sm font-semibold text-primary-fg mb-4">Recent Attendance Records</h3>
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
              {recentAttendance?.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-muted-fg">
                    No recent attendance logs found.
                  </td>
                </tr>
              ) : (
                recentAttendance?.map((row) => (
                  <tr key={row.id} className="hover:bg-muted/40 transition-colors">
                    <td className="px-6 py-4 font-medium text-primary-fg">
                      {new Date(row.attendance_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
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
      </div>
    </div>
  );
};

export default EmployeeDashboard;
