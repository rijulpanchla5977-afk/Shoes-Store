import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Layers,
  Boxes,
  MessageSquare,
  Settings,
  LogOut,
  ShieldCheck,
  ChevronRight,
  Menu,
  X,
  Store,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AdminSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Products', path: '/admin/products', icon: Package },
    { name: 'Orders', path: '/admin/orders', icon: ShoppingBag },
    { name: 'Customers', path: '/admin/customers', icon: Users },
    { name: 'Categories', path: '/admin/categories', icon: Layers },
    { name: 'Inventory', path: '/admin/inventory', icon: Boxes },
    { name: 'Messages', path: '/admin/messages', icon: MessageSquare },
    { name: 'Settings', path: '/admin/settings', icon: Settings },
  ];

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(`${path}/`);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navContent = (
    <div className="flex flex-col justify-between h-full">
      <div className="space-y-6">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2 pt-1">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-jod-gold to-jod-gold-dark flex items-center justify-center shadow-jod-gold-sm">
              <span className="font-display font-black text-black text-xl">J</span>
            </div>
            <div>
              <div className="font-display font-black text-lg tracking-wider text-white flex items-center gap-1.5">
                JOD<span className="gradient-gold font-light">ADMIN</span>
              </div>
              <p className="text-[10px] text-jod-slate font-semibold uppercase tracking-widest">
                Management Console
              </p>
            </div>
          </Link>
          {mobileOpen && (
            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-1.5 text-jod-slate hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Admin Identity Badge */}
        <div className="p-3.5 rounded-2xl glass-card border border-jod-border flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-jod-gold to-jod-gold-dark flex items-center justify-center text-black font-black text-sm shadow-jod-gold-sm">
            {user?.name?.charAt(0)?.toUpperCase() || 'A'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white truncate">{user?.name || 'Administrator'}</p>
            <p className="text-[10px] text-jod-gold font-semibold uppercase tracking-wider flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-jod-gold" /> {user?.role || 'Super Admin'}
            </p>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  active
                    ? 'bg-jod-gold text-black shadow-jod-gold-sm'
                    : 'text-jod-silver hover:text-white hover:bg-jod-surface'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.name}</span>
                </div>
                {active && <ChevronRight className="w-3.5 h-3.5" />}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer */}
      <div className="pt-4 border-t border-jod-border/60 space-y-2">
        <Link
          to="/"
          className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-bold text-jod-slate hover:text-white hover:bg-jod-surface transition-colors"
        >
          <Store className="w-4 h-4 text-jod-gold" />
          <span>Customer Storefront</span>
        </Link>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2.5 w-full text-left px-3.5 py-2 rounded-xl text-xs font-bold text-red-400 hover:bg-red-500/10 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out Admin</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header Bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-jod-darker/95 backdrop-blur-md border-b border-jod-border px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-jod-gold flex items-center justify-center font-black text-black text-xs">
            J
          </div>
          <span className="font-display font-black text-sm text-white">ADMIN CONSOLE</span>
        </Link>
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 text-jod-silver hover:text-white"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/80 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Slide-Out Drawer */}
      <aside
        className={`lg:hidden fixed inset-y-0 left-0 z-50 w-72 bg-jod-darker border-r border-jod-border p-5 transform transition-transform duration-300 ease-in-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {navContent}
      </aside>

      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex w-64 glass-panel border-r border-jod-border flex-col justify-between h-screen sticky top-0 p-5 z-30 shrink-0">
        {navContent}
      </aside>
    </>
  );
};

export default AdminSidebar;
