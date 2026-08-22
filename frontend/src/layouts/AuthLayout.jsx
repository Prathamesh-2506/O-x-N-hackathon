import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

const AuthLayout = () => {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-primary-bg">
        <div className="flex flex-col items-center">
          <div className="w-10 h-10 border-4 border-primary-accent border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-muted-fg font-medium">Loading session...</p>
        </div>
      </div>
    );
  }

  // Redirect to correct dashboard if already logged in
  if (isAuthenticated) {
    if (user.role === 'ADMIN' || user.role === 'HR') {
      return <Navigate to="/admin" replace />;
    }
    return <Navigate to="/employee" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-primary-bg">
      <div className="sm:mx-auto sm:w-full sm:max-flow-md flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center space-x-2"
        >
          <span className="font-serif text-3xl font-bold tracking-tight text-primary-accent">
            Dayflow
          </span>
          <span className="bg-primary-accent/10 text-primary-accent text-xs font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider">
            HRMS
          </span>
        </motion.div>
        <h2 className="mt-6 text-center text-sm font-medium text-muted-fg font-sans">
          Human Resource Management System
        </h2>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="bg-card py-8 px-6 shadow-sm border border-border sm:rounded-xl sm:px-10"
        >
          <Outlet />
        </motion.div>
      </div>
    </div>
  );
};

export default AuthLayout;
