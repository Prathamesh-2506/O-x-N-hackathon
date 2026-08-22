import React, { useState, useEffect } from 'react';
import { leaveService } from '../../services/leaveService';
import { validateLeaveDates } from '../../utils/validation';
import { motion } from 'framer-motion';

const LeavesPage = () => {
  const [types, setTypes] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  
  // Form fields
  const [leaveTypeId, setLeaveTypeId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchLeaveData = async () => {
    try {
      setLoading(true);
      const [typesRes, recordsRes] = await Promise.all([
        leaveService.getLeaveTypes(),
        leaveService.getMeLeaves()
      ]);
      if (typesRes.success) setTypes(typesRes.data);
      if (recordsRes.success) setRecords(recordsRes.data);
    } catch (err) {
      setServerError('Failed to load leave records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaveData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setServerError('');
    setSuccess('');

    const formErrors = {};
    if (!leaveTypeId) {
      formErrors.leaveTypeId = 'Please select a leave type.';
    }
    
    const datesVal = validateLeaveDates(startDate, endDate);
    if (!datesVal.valid) {
      formErrors.dates = datesVal.message;
    }

    if (!reason || reason.trim() === '') {
      formErrors.reason = 'Please enter a leave reason.';
    }

    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    try {
      setSubmitLoading(true);
      const res = await leaveService.applyLeave({
        leaveTypeId: parseInt(leaveTypeId, 10),
        startDate,
        endDate,
        reason
      });
      if (res.success) {
        setSuccess('Leave request submitted successfully.');
        setLeaveTypeId('');
        setStartDate('');
        setEndDate('');
        setReason('');
        fetchLeaveData();
      }
    } catch (err) {
      setServerError(err.message || 'Failed to apply for leave.');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-64 skeleton rounded-xl"></div>
        <div className="h-64 skeleton rounded-xl"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Upper Grid: Application Form & General Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Card */}
        <div className="bg-card border border-border p-6 rounded-xl lg:col-span-2">
          <h2 className="text-base font-semibold text-primary-fg mb-4">Request Leave</h2>
          
          {serverError && (
            <div className="bg-error/10 border border-error/25 text-error px-4 py-2.5 rounded-lg text-xs font-medium mb-4">
              {serverError}
            </div>
          )}
          {success && (
            <div className="bg-success/10 border border-success/25 text-success px-4 py-2.5 rounded-lg text-xs font-medium mb-4">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="leaveType" className="block text-xs font-semibold text-primary-fg mb-1">
                  Leave Type
                </label>
                <select
                  id="leaveType"
                  value={leaveTypeId}
                  onChange={(e) => setLeaveTypeId(e.target.value)}
                  disabled={submitLoading}
                  className={`w-full px-3 py-2 text-sm border bg-primary-bg rounded-lg focus:outline-none transition-all ${
                    errors.leaveTypeId ? 'border-error' : 'border-border'
                  }`}
                >
                  <option value="">Select a leave type</option>
                  {types.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.default_days} days entitlement)</option>
                  ))}
                </select>
                {errors.leaveTypeId && <p className="mt-1 text-[10px] text-error font-medium">{errors.leaveTypeId}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="startDate" className="block text-xs font-semibold text-primary-fg mb-1">
                  Start Date
                </label>
                <input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  disabled={submitLoading}
                  className="w-full px-3 py-2 text-sm border border-border bg-primary-bg rounded-lg focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="endDate" className="block text-xs font-semibold text-primary-fg mb-1">
                  End Date
                </label>
                <input
                  id="endDate"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  disabled={submitLoading}
                  className="w-full px-3 py-2 text-sm border border-border bg-primary-bg rounded-lg focus:outline-none"
                />
              </div>
            </div>
            {errors.dates && <p className="text-[10px] text-error font-medium">{errors.dates}</p>}

            <div>
              <label htmlFor="reason" className="block text-xs font-semibold text-primary-fg mb-1">
                Reason / Remarks
              </label>
              <textarea
                id="reason"
                rows="3"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                disabled={submitLoading}
                className={`w-full px-3 py-2 text-sm border bg-primary-bg rounded-lg focus:outline-none transition-all ${
                  errors.reason ? 'border-error' : 'border-border'
                }`}
                placeholder="Reason for requesting leave..."
              />
              {errors.reason && <p className="mt-1 text-[10px] text-error font-medium">{errors.reason}</p>}
            </div>

            <button
              type="submit"
              disabled={submitLoading}
              className="py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-xs font-bold text-white bg-primary-accent hover:bg-primary-accentSecondary transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
            >
              {submitLoading ? 'Submitting request...' : 'Submit Leave Request'}
            </button>
          </form>
        </div>

        {/* Info Card */}
        <div className="bg-card border border-border p-6 rounded-xl flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-primary-fg mb-4">Leave Policy Information</h3>
            <div className="space-y-4 text-xs text-muted-fg leading-relaxed">
              <p>
                <strong>PAID leave:</strong> Standard annual leaves. Entitlement: 15 days per calendar year.
              </p>
              <p>
                <strong>SICK leave:</strong> Applied in case of medical issues. Entitlement: 10 days.
              </p>
              <p>
                <strong>UNPAID leave:</strong> Granted on exceptional basis when annual leaves are exhausted.
              </p>
            </div>
          </div>
          <div className="bg-primary-bg p-4 border border-border/50 rounded-lg text-center mt-6">
            <span className="text-2xl font-bold text-primary-accent font-serif">
              {records.filter(r => r.status === 'APPROVED').length}
            </span>
            <p className="text-[10px] text-muted-fg font-medium mt-1 uppercase">Approved requests this year</p>
          </div>
        </div>
      </div>

      {/* Leave Application History Table */}
      <div className="bg-card border border-border p-6 rounded-xl">
        <h2 className="text-base font-semibold text-primary-fg mb-4">My Leave History</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border text-left">
            <thead>
              <tr className="text-xs font-semibold text-muted-fg uppercase tracking-wider bg-primary-bg">
                <th className="px-6 py-3">Leave Type</th>
                <th className="px-6 py-3">Start Date</th>
                <th className="px-6 py-3">End Date</th>
                <th className="px-6 py-3">Reason</th>
                <th className="px-6 py-3">Decision Comments</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs">
              {records.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-muted-fg">
                    No leave requests found.
                  </td>
                </tr>
              ) : (
                records.map((row) => (
                  <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 font-semibold text-primary-fg">{row.leave_type_name}</td>
                    <td className="px-6 py-4 text-muted-fg">
                      {new Date(row.start_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-4 text-muted-fg">
                      {new Date(row.end_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-4 text-muted-fg max-w-xs truncate">{row.reason}</td>
                    <td className="px-6 py-4 text-muted-fg max-w-xs truncate">{row.admin_comment || '—'}</td>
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

export default LeavesPage;
