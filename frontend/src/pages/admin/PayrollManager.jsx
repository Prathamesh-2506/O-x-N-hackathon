import React, { useState, useEffect } from 'react';
import { payrollService } from '../../services/payrollService';
import { employeeService } from '../../services/employeeService';
import { validateSalaryFields } from '../../utils/validation';
import { motion, AnimatePresence } from 'framer-motion';

const PayrollManager = () => {
  const [salaries, setSalaries] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters state
  const [search, setSearch] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [page, setPage] = useState(1);
  const [limit] = useState(15);

  // Update modal state
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [basicSalary, setBasicSalary] = useState('');
  const [allowances, setAllowances] = useState('');
  const [deductions, setDeductions] = useState('');
  
  const [formErrors, setFormErrors] = useState({});
  const [submitLoading, setSubmitLoading] = useState(false);

  const fetchPayrollManagerData = async () => {
    try {
      setLoading(true);
      const [salRes, deptRes] = await Promise.all([
        payrollService.getAllSalaries({ search, departmentId, page, limit }),
        employeeService.getDepartments()
      ]);

      if (salRes.success) {
        setSalaries(salRes.data.records);
        setTotal(salRes.data.total);
      }
      if (deptRes.success) {
        setDepartments(deptRes.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load payroll records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayrollManagerData();
  }, [search, departmentId, page]);

  const handleFilterChange = () => {
    setPage(1);
  };

  const handleUpdateClick = (row) => {
    setSelectedRecord(row);
    setBasicSalary(row.basic_salary);
    setAllowances(row.allowances);
    setDeductions(row.deductions);
    setFormErrors({});
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRecord) return;

    setFormErrors({});
    setError('');

    // Form validations
    const val = validateSalaryFields(basicSalary, allowances, deductions);
    if (!val.valid) {
      setFormErrors({ general: val.message });
      return;
    }

    try {
      setSubmitLoading(true);
      const res = await payrollService.updateSalary(selectedRecord.employee_id, {
        basicSalary: parseFloat(basicSalary),
        allowances: parseFloat(allowances || 0),
        deductions: parseFloat(deductions || 0)
      });

      if (res.success) {
        setSelectedRecord(null);
        fetchPayrollManagerData();
      }
    } catch (err) {
      setFormErrors({ general: err.message || 'Failed to update payroll.' });
    } finally {
      setSubmitLoading(false);
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6 bg-card border border-border p-6 rounded-xl relative">
      <div className="border-b border-border pb-4 mb-4">
        <h2 className="text-base font-semibold text-primary-fg font-sans">Payroll Management</h2>
        <p className="text-xs text-muted-fg mt-1">Review compensation structures and update payroll components for employees</p>
      </div>

      {error && (
        <div className="bg-error/10 border border-error/25 text-error px-4 py-2.5 rounded-lg text-xs font-medium">
          {error}
        </div>
      )}

      {/* Filters Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-semibold">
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
            onClick={() => { setDepartmentId(''); setSearch(''); setPage(1); }}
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
              <th className="px-6 py-3">Basic Salary</th>
              <th className="px-6 py-3">Allowances</th>
              <th className="px-6 py-3">Deductions</th>
              <th className="px-6 py-3">Gross Salary</th>
              <th className="px-6 py-3">Net Salary</th>
              <th className="px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-xs">
            {loading ? (
              <tr>
                <td colSpan="7" className="px-6 py-8 text-center text-muted-fg animate-pulse">
                  Loading records...
                </td>
              </tr>
            ) : salaries.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-6 py-8 text-center text-muted-fg">
                  No salary records found.
                </td>
              </tr>
            ) : (
              salaries.map((row) => (
                <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-primary-fg">{row.first_name} {row.last_name}</div>
                    <div className="text-[10px] text-muted-fg font-mono mt-0.5">{row.employee_code} ({row.department_name || '—'})</div>
                  </td>
                  <td className="px-6 py-4 text-muted-fg">${parseFloat(row.basic_salary).toFixed(2)}</td>
                  <td className="px-6 py-4 text-success">+${parseFloat(row.allowances).toFixed(2)}</td>
                  <td className="px-6 py-4 text-error">-${parseFloat(row.deductions).toFixed(2)}</td>
                  <td className="px-6 py-4 text-primary-fg font-semibold">${parseFloat(row.gross_salary).toFixed(2)}</td>
                  <td className="px-6 py-4 text-success font-bold">${parseFloat(row.net_salary).toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleUpdateClick(row)}
                      className="text-xs font-bold text-primary-accent hover:text-primary-accentSecondary transition-colors"
                    >
                      Update
                    </button>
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

      {/* Salary Update Modal */}
      <AnimatePresence>
        {selectedRecord && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedRecord(null)}
              className="fixed inset-0 z-20 bg-primary-fg"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-0 m-auto max-w-sm h-fit bg-card border border-border rounded-xl shadow-md p-6 z-30 flex flex-col justify-between text-xs text-primary-fg"
            >
              <form onSubmit={handleUpdateSubmit} className="space-y-4">
                <h3 className="text-sm font-semibold mb-1">Update Salary Structure</h3>
                <p className="text-[11px] text-muted-fg mb-3">
                  Employee: {selectedRecord.first_name} {selectedRecord.last_name} ({selectedRecord.employee_code})
                </p>

                {formErrors.general && (
                  <div className="bg-error/10 border border-error/25 text-error px-3 py-2 rounded-lg text-[10px] font-medium">
                    {formErrors.general}
                  </div>
                )}

                <div>
                  <label htmlFor="basicSalary" className="block font-semibold mb-1">Basic Salary</label>
                  <input
                    id="basicSalary"
                    type="number"
                    step="0.01"
                    value={basicSalary}
                    onChange={(e) => setBasicSalary(e.target.value)}
                    disabled={submitLoading}
                    className="w-full px-3 py-2 border border-border bg-primary-bg rounded-lg focus:outline-none"
                    placeholder="e.g. 5000"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="allowances" className="block font-semibold mb-1">Allowances</label>
                  <input
                    id="allowances"
                    type="number"
                    step="0.01"
                    value={allowances}
                    onChange={(e) => setAllowances(e.target.value)}
                    disabled={submitLoading}
                    className="w-full px-3 py-2 border border-border bg-primary-bg rounded-lg focus:outline-none"
                    placeholder="e.g. 1000"
                  />
                </div>

                <div>
                  <label htmlFor="deductions" className="block font-semibold mb-1">Deductions</label>
                  <input
                    id="deductions"
                    type="number"
                    step="0.01"
                    value={deductions}
                    onChange={(e) => setDeductions(e.target.value)}
                    disabled={submitLoading}
                    className="w-full px-3 py-2 border border-border bg-primary-bg rounded-lg focus:outline-none"
                    placeholder="e.g. 200"
                  />
                </div>

                <div className="flex justify-end space-x-3 border-t border-border pt-4">
                  <button
                    type="button"
                    onClick={() => setSelectedRecord(null)}
                    disabled={submitLoading}
                    className="px-3 py-2 border border-border rounded-lg hover:bg-muted font-semibold transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitLoading}
                    className="px-3 py-2 border border-transparent rounded-lg text-white bg-primary-accent hover:bg-primary-accentSecondary font-bold shadow-sm transition-colors"
                  >
                    {submitLoading ? 'Saving...' : 'Save Structure'}
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PayrollManager;
