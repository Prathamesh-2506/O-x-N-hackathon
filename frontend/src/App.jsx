import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Layouts
import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Pages - Auth
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Pages - Employee
import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import AttendancePage from './pages/employee/AttendancePage';
import LeavesPage from './pages/employee/LeavesPage';
import PayrollPage from './pages/employee/PayrollPage';

// Pages - Admin
import AdminDashboard from './pages/admin/AdminDashboard';
import EmployeesPage from './pages/admin/EmployeesPage';
import AttendanceMonitor from './pages/admin/AttendanceMonitor';
import LeaveRequestsPage from './pages/admin/LeaveRequestsPage';
import PayrollManager from './pages/admin/PayrollManager';
import AuditLogsPage from './pages/admin/AuditLogsPage';

// Pages - Generic
import ProfilePage from './pages/ProfilePage';

// Helper component for private route protection
const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-primary-bg">
        <div className="flex flex-col items-center">
          <div className="w-10 h-10 border-4 border-primary-accent border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-muted-fg font-medium">Authenticating...</p>
        </div>
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

// Helper component for administrative checks
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return null;

  const isAdminOrHr = user && (user.role === 'ADMIN' || user.role === 'HR');
  return isAdminOrHr ? children : <Navigate to="/employee" replace />;
};

function App() {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Auth Public Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* Authenticated Dashboard Routes */}
      <Route
        element={
          <PrivateRoute>
            <DashboardLayout />
          </PrivateRoute>
        }
      >
        {/* Redirect based on role */}
        <Route
          path="/"
          element={
            user ? (
              user.role === 'ADMIN' || user.role === 'HR' ? (
                <Navigate to="/admin" replace />
              ) : (
                <Navigate to="/employee" replace />
              )
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Employee Protected Routes */}
        <Route path="/employee" element={<EmployeeDashboard />} />
        <Route path="/attendance" element={<AttendancePage />} />
        <Route path="/leaves" element={<LeavesPage />} />
        <Route path="/payroll" element={<PayrollPage />} />

        {/* Generic Profile Route */}
        <Route path="/profile/:id" element={<ProfilePage />} />

        {/* Admin / HR Protected Routes */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/employees"
          element={
            <AdminRoute>
              <EmployeesPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/attendance"
          element={
            <AdminRoute>
              <AttendanceMonitor />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/leaves"
          element={
            <AdminRoute>
              <LeaveRequestsPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/payroll"
          element={
            <AdminRoute>
              <PayrollManager />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/audit-logs"
          element={
            <AdminRoute>
              <AuditLogsPage />
            </AdminRoute>
          }
        />
      </Route>

      {/* Catch-all redirection */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
