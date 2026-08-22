import React, { useState, useEffect } from 'react';
import { payrollService } from '../../services/payrollService';
import { motion } from 'framer-motion';

const PayrollPage = () => {
  const [payroll, setPayroll] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPayroll = async () => {
    try {
      setLoading(true);
      const res = await payrollService.getMeSalary();
      if (res.success) {
        setPayroll(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load payroll details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayroll();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-64 skeleton rounded-xl"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-card border border-border p-6 rounded-xl">
        <div className="border-b border-border pb-4 mb-6">
          <h2 className="text-base font-semibold text-primary-fg font-sans">My Payroll Profile</h2>
          <p className="text-xs text-muted-fg mt-1">Confidential and secure details of your monthly compensation structure</p>
        </div>

        {error ? (
          <div className="bg-error/10 border border-error/25 text-error px-4 py-2.5 rounded-lg text-xs font-medium">
            {error}
          </div>
        ) : (
          <div className="space-y-6 text-xs">
            {/* Net Salary Highlight */}
            <div className="bg-primary-bg p-6 border border-border/50 rounded-xl text-center">
              <span className="text-xs text-muted-fg uppercase font-medium">Net Monthly Compensation (Take-Home)</span>
              <div className="text-3xl font-serif font-bold text-success mt-2">
                ${parseFloat(payroll.net_salary).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
              <p className="text-[10px] text-muted-fg mt-1.5 uppercase font-semibold">
                Effective From: {new Date(payroll.effective_from).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })}
              </p>
            </div>

            {/* Calculations details */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold text-primary-fg uppercase tracking-wider">Structure Breakdown</h3>
              <div className="divide-y divide-border/60">
                <div className="py-3 flex justify-between">
                  <span className="text-muted-fg font-medium">Basic Salary</span>
                  <span className="font-semibold text-primary-fg">
                    ${parseFloat(payroll.basic_salary).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-muted-fg font-medium">Allowances (Housing, Medical, Transport)</span>
                  <span className="font-semibold text-success">
                    +${parseFloat(payroll.allowances).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="py-3 flex justify-between bg-muted/20 px-2 rounded">
                  <span className="text-primary-fg font-semibold">Gross Salary</span>
                  <span className="font-bold text-primary-fg">
                    ${parseFloat(payroll.gross_salary).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-muted-fg font-medium">Deductions (Tax, Social Security, Penalties)</span>
                  <span className="font-semibold text-error">
                    -${parseFloat(payroll.deductions).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>

            {/* Privacy notice alerts */}
            <div className="bg-primary-bg p-4 border border-border/30 rounded-lg flex items-start space-x-2 text-[10px] text-muted-fg leading-normal">
              <svg className="w-4 h-4 text-primary-accent mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <div>
                <strong>Confidentiality Notice:</strong> This payroll statement is private business data. If you detect any discrepancies, please raise an official ticket or contact the Human Resource department immediately.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PayrollPage;
