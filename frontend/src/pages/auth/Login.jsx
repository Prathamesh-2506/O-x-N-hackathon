import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { validateEmail } from '../../utils/validation';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setServerError('');

    // Frontend validations
    const emailVal = validateEmail(email);
    const formErrors = {};
    if (!emailVal.valid) {
      formErrors.email = emailVal.message;
    }
    if (!password) {
      formErrors.password = 'Password is required.';
    }

    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    try {
      setLoading(true);
      const res = await login(email, password);
      if (res.user.role === 'ADMIN' || res.user.role === 'HR') {
        navigate('/admin');
      } else {
        navigate('/employee');
      }
    } catch (err) {
      setServerError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-primary-fg text-center">Sign in to your account</h3>
        <p className="mt-1 text-center text-xs text-muted-fg">
          Or{' '}
          <Link to="/register" className="font-semibold text-primary-accent hover:text-primary-accentSecondary transition-colors">
            register a new employee profile
          </Link>
        </p>
      </div>

      {serverError && (
        <div className="bg-error/10 border border-error/25 text-error px-4 py-2.5 rounded-lg text-xs font-medium">
          {serverError}
        </div>
      )}

      <form className="space-y-4" onSubmit={handleSubmit}>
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
              errors.email ? 'border-error focus:ring-1 focus:ring-error' : 'border-border focus:ring-1 focus:ring-primary-accent'
            }`}
            placeholder="you@company.com"
          />
          {errors.email && <p className="mt-1 text-[11px] text-error font-medium">{errors.email}</p>}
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
              errors.password ? 'border-error focus:ring-1 focus:ring-error' : 'border-border focus:ring-1 focus:ring-primary-accent'
            }`}
            placeholder="••••••••"
          />
          {errors.password && <p className="mt-1 text-[11px] text-error font-medium">{errors.password}</p>}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-primary-accent hover:bg-primary-accentSecondary transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
    </div>
  );
};

export default Login;
