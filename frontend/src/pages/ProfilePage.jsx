import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { employeeService } from '../services/employeeService';
import { validatePhone } from '../utils/validation';
import { motion } from 'framer-motion';

const ProfilePage = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  
  const [profile, setProfile] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  
  // Editable fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  
  // Admin-only fields
  const [designation, setDesignation] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [employmentStatus, setEmploymentStatus] = useState('');

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchProfileAndDepts = async () => {
    try {
      setLoading(true);
      const [profRes, deptRes] = await Promise.all([
        employeeService.getProfile(id),
        currentUser.role !== 'EMPLOYEE' ? employeeService.getDepartments() : Promise.resolve({ success: true, data: [] })
      ]);

      if (profRes.success) {
        const p = profRes.data;
        setProfile(p);
        setFirstName(p.first_name);
        setLastName(p.last_name);
        setPhone(p.phone || '');
        setAddress(p.address || '');
        setDateOfBirth(p.date_of_birth ? p.date_of_birth.split('T')[0] : '');
        setDesignation(p.designation);
        setDepartmentId(p.department_id || '');
        setEmploymentStatus(p.employment_status);
      }

      if (deptRes.success) {
        setDepartments(deptRes.data);
      }
    } catch (err) {
      setServerError(err.message || 'Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileAndDepts();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setServerError('');
    setSuccess('');

    const formErrors = {};
    if (!firstName || firstName.trim() === '') {
      formErrors.firstName = 'First name is required.';
    }
    if (!lastName || lastName.trim() === '') {
      formErrors.lastName = 'Last name is required.';
    }
    
    if (phone) {
      const phoneVal = validatePhone(phone);
      if (!phoneVal.valid) {
        formErrors.phone = phoneVal.message;
      }
    }

    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    try {
      setActionLoading(true);
      
      const payload = {
        firstName,
        lastName,
        phone,
        address,
        dateOfBirth
      };

      if (currentUser.role !== 'EMPLOYEE') {
        payload.designation = designation;
        payload.departmentId = departmentId ? parseInt(departmentId, 10) : null;
        payload.employmentStatus = employmentStatus;
      }

      const res = await employeeService.updateProfile(id, payload);
      if (res.success) {
        setSuccess('Profile updated successfully.');
        fetchProfileAndDepts();
      }
    } catch (err) {
      setServerError(err.message || 'Failed to update profile.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <div className="h-64 skeleton rounded-xl"></div>;
  }

  const isAdminOrHr = currentUser.role === 'ADMIN' || currentUser.role === 'HR';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-card border border-border p-6 rounded-xl">
        <div className="border-b border-border pb-4 mb-6">
          <h2 className="text-base font-semibold text-primary-fg font-sans">
            {isAdminOrHr ? 'Edit Employee Profile' : 'My Personal Profile'}
          </h2>
          <p className="text-xs text-muted-fg mt-1">
            {isAdminOrHr ? 'Manage and update employee specifications' : 'View your job details and edit permitted contact settings'}
          </p>
        </div>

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

        <form onSubmit={handleSubmit} className="space-y-6 text-xs text-primary-fg">
          {/* Read-only system properties */}
          <div className="bg-primary-bg p-4 border border-border/50 rounded-lg grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div>
              <span className="text-[10px] text-muted-fg uppercase font-medium">Employee Code</span>
              <p className="font-mono text-xs font-bold text-primary-fg mt-0.5">{profile.employee_code}</p>
            </div>
            <div>
              <span className="text-[10px] text-muted-fg uppercase font-medium">Email Address</span>
              <p className="font-semibold mt-0.5">{profile.email}</p>
            </div>
            <div>
              <span className="text-[10px] text-muted-fg uppercase font-medium">Joining Date</span>
              <p className="font-semibold mt-0.5">
                {new Date(profile.joining_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
              </p>
            </div>
          </div>

          {/* Core profile settings */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="first_name" className="block text-xs font-semibold mb-1">First Name</label>
              <input
                id="first_name"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                disabled={actionLoading}
                className="w-full px-3 py-2 text-sm border border-border bg-primary-bg rounded-lg focus:outline-none"
              />
              {errors.firstName && <p className="mt-1 text-[10px] text-error font-medium">{errors.firstName}</p>}
            </div>

            <div>
              <label htmlFor="last_name" className="block text-xs font-semibold mb-1">Last Name</label>
              <input
                id="last_name"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                disabled={actionLoading}
                className="w-full px-3 py-2 text-sm border border-border bg-primary-bg rounded-lg focus:outline-none"
              />
              {errors.lastName && <p className="mt-1 text-[10px] text-error font-medium">{errors.lastName}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="phone" className="block text-xs font-semibold mb-1">Phone Number</label>
              <input
                id="phone"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={actionLoading}
                className="w-full px-3 py-2 text-sm border border-border bg-primary-bg rounded-lg focus:outline-none"
                placeholder="1234567890"
              />
              {errors.phone && <p className="mt-1 text-[10px] text-error font-medium">{errors.phone}</p>}
            </div>

            <div>
              <label htmlFor="dob" className="block text-xs font-semibold mb-1">Date of Birth</label>
              <input
                id="dob"
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                disabled={actionLoading}
                className="w-full px-3 py-2 text-sm border border-border bg-primary-bg rounded-lg focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="address" className="block text-xs font-semibold mb-1">Residential Address</label>
            <textarea
              id="address"
              rows="2.5"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              disabled={actionLoading}
              className="w-full px-3 py-2 text-sm border border-border bg-primary-bg rounded-lg focus:outline-none"
              placeholder="123 Home Street, Apt 4B"
            />
          </div>

          {/* Admin/HR SPECIFIC fields */}
          {isAdminOrHr ? (
            <div className="border-t border-border pt-6 space-y-4">
              <h3 className="text-xs font-bold text-primary-fg uppercase tracking-wider mb-2">Job Information (HR Settings)</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="designation" className="block text-xs font-semibold mb-1">Designation</label>
                  <input
                    id="designation"
                    type="text"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    disabled={actionLoading}
                    className="w-full px-3 py-2 text-sm border border-border bg-primary-bg rounded-lg focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="department" className="block text-xs font-semibold mb-1">Department</label>
                  <select
                    id="department"
                    value={departmentId}
                    onChange={(e) => setDepartmentId(e.target.value)}
                    disabled={actionLoading}
                    className="w-full px-3 py-2 text-sm border border-border bg-primary-bg rounded-lg focus:outline-none"
                  >
                    <option value="">No Department</option>
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="status" className="block text-xs font-semibold mb-1">Employment Status</label>
                  <select
                    id="status"
                    value={employmentStatus}
                    onChange={(e) => setEmploymentStatus(e.target.value)}
                    disabled={actionLoading}
                    className="w-full px-3 py-2 text-sm border border-border bg-primary-bg rounded-lg focus:outline-none"
                  >
                    <option value="FULL_TIME">FULL_TIME</option>
                    <option value="PART_TIME">PART_TIME</option>
                    <option value="CONTRACT">CONTRACT</option>
                  </select>
                </div>
              </div>
            </div>
          ) : (
            <div className="border-t border-border pt-6 grid grid-cols-2 gap-4">
              <div>
                <span className="text-[10px] text-muted-fg uppercase font-medium">Designation</span>
                <p className="font-semibold text-primary-fg mt-0.5">{profile.designation}</p>
              </div>
              <div>
                <span className="text-[10px] text-muted-fg uppercase font-medium">Department</span>
                <p className="font-semibold text-primary-fg mt-0.5">{profile.department_name || 'No Department'}</p>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={actionLoading}
            className="py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-xs font-bold text-white bg-primary-accent hover:bg-primary-accentSecondary transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {actionLoading ? 'Saving changes...' : 'Save Settings'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
