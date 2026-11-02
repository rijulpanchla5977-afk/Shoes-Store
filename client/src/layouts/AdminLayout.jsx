import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import AdminSidebar from '../components/AdminSidebar';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const AdminLayout = () => {
  const { user, isAdmin, isLoggedIn } = useAuth();
  const location = useLocation();

  // 1. If not logged in at all -> redirect to login with return path
  if (!isLoggedIn) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  // 2. If logged in as normal customer -> access denied, redirect to storefront
  if (!isAdmin) {
    toast.error('Access Denied. Administrator credentials required.');
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex min-h-screen bg-jod-dark text-slate-100">
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto min-w-0">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
