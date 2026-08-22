import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { validateEmail, validatePassword } from '../../utils/validation';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [employeeCode, setEmployeeCode] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setServerError('');
    setSuccessMsg('');

    const formErrors = {};

    // Validate Required
    if (!employeeCode || employeeCode.trim() === '') {
      formErrors.employeeCode = 'Employee code is required.';
    } else if (!/^EMP-[0-9]+$/.test(employeeCode)) {
      formErrors.employeeCode = 'Must match EMP-XXX format (e.g. EMP-003).';
    }

    if (!firstName || firstName.trim() === '') {
      formErrors.firstName = 'First name is required.';
    }
    if (!lastName || lastName.trim() === '') {
      formErrors.lastName = 'Last name is required.';
    }

    const emailVal = validateEmail(email);
    if (!emailVal.valid) {
      formErrors.email = emailVal.message;
    }

    const passVal = validatePassword(password);
    if (!passVal.valid) {
      formErrors.password = passVal.message;
    }

    if (password !== confirmPassword) {
      formErrors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    try {
      setLoading(true);
      const res = await register({
        employeeCode,
        firstName,
        lastName,
        email,
        password,
        confirmPassword
      });
      setSuccessMsg(res.message || 'Registration successful! Redirecting to login...');
      setTimeout(() => {
        navigate('/login');
      }, 2500);
    } catch (err) {
      setServerError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-primary-fg text-center">Register employee account</h3>
        <p className="mt-1 text-center text-xs text-muted-fg">
          Or{' '}
          <Link to="/login" className="font-semibold text-primary-accent hover:text-primary-accentSecondary transition-colors">
            log in to existing account
          </Link>
        </p>
      </div>

      {serverError && (
        <div className="bg-error/10 border border-error/25 text-error px-4 py-2.5 rounded-lg text-xs font-medium">
          {serverError}
        </div>
      )}

      {successMsg && (
        <div className="bg-success/10 border border-success/25 text-success px-4 py-2.5 rounded-lg text-xs font-medium animate-pulse">
          {successMsg}
        </div>
      )}

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="firstName" className="block text-xs font-semibold text-primary-fg mb-1">
              First Name
            </label>
            <input
              id="firstName"
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              disabled={loading}
              className={`w-full px-3 py-2 text-sm border bg-primary-bg rounded-lg focus:outline-none transition-all ${
                errors.firstName ? 'border-error' : 'border-border'
              }`}
              placeholder="Alice"
            />
            {errors.firstName && <p className="mt-1 text-[10px] text-error font-medium">{errors.firstName}</p>}
          </div>

          <div>
            <label htmlFor="lastName" className="block text-xs font-semibold text-primary-fg mb-1">
              Last Name
            </label>
            <input
              id="lastName"
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              disabled={loading}
              className={`w-full px-3 py-2 text-sm border bg-primary-bg rounded-lg focus:outline-none transition-all ${
                errors.lastName ? 'border-error' : 'border-border'
              }`}
              placeholder="Smith"
            />
            {errors.lastName && <p className="mt-1 text-[10px] text-error font-medium">{errors.lastName}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="employeeCode" className="block text-xs font-semibold text-primary-fg mb-1">
            Employee Code
          </label>
          <input
            id="employeeCode"
            type="text"
            value={employeeCode}
            onChange={(e) => setEmployeeCode(e.target.value)}
            disabled={loading}
            className={`w-full px-3 py-2 text-sm border bg-primary-bg rounded-lg focus:outline-none transition-all ${
              errors.employeeCode ? 'border-error' : 'border-border'
            }`}
            placeholder="EMP-003"
          />
          {errors.employeeCode && <p className="mt-1 text-[10px] text-error font-medium">{errors.employeeCode}</p>}
        </div>

        <div>
          <label htmlFor="email" className="block text-xs font-semibold text-primary-fg mb-1">
            Email address
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
            className={`w-full px-3 py-2 text-sm border bg-primary-bg rounded-lg focus:outline-none transition-all ${
              errors.email ? 'border-error' : 'border-border'
            }`}
            placeholder="alice@dayflow.com"
          />
          {errors.email && <p className="mt-1 text-[10px] text-error font-medium">{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="password" className="block text-xs font-semibold text-primary-fg mb-1">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            className={`w-full px-3 py-2 text-sm border bg-primary-bg rounded-lg focus:outline-none transition-all ${
              errors.password ? 'border-error' : 'border-border'
            }`}
            placeholder="••••••••"
          />
          {errors.password && <p className="mt-1 text-[10px] text-error font-medium">{errors.password}</p>}
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-xs font-semibold text-primary-fg mb-1">
            Confirm Password
          </label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={loading}
            className={`w-full px-3 py-2 text-sm border bg-primary-bg rounded-lg focus:outline-none transition-all ${
              errors.confirmPassword ? 'border-error' : 'border-border'
            }`}
            placeholder="••••••••"
          />
          {errors.confirmPassword && <p className="mt-1 text-[10px] text-error font-medium">{errors.confirmPassword}</p>}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-primary-accent hover:bg-primary-accentSecondary transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
        >
          {loading ? 'Registering...' : 'Register'}
        </button>
      </form>
    </div>
  );
};

export default Register;
