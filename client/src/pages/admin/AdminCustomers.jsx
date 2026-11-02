import React, { useState, useEffect } from 'react';
import {
  Search,
  User,
  Mail,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  RefreshCw,
  ShoppingBag,
  Eye,
  EyeOff,
  Copy,
  X,
  Phone,
  KeyRound,
  MapPin,
  Lock,
  Edit3,
  Check,
  Send,
  Download,
} from 'lucide-react';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';

const formatPrice = (val) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // Password visibility map { [userId]: boolean }
  const [visiblePasswords, setVisiblePasswords] = useState({});

  // Reset Password State in Modal
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [isResettingPassword, setIsResettingPassword] = useState(false);

  const fetchCustomers = async (searchQuery = '') => {
    setLoading(true);
    try {
      const res = await adminAPI.listUsers({ search: searchQuery, limit: 100 });
      const list = res.data?.data?.users || res.data?.users || res.data || [];
      setCustomers(list);
    } catch (error) {
      toast.error('Failed to load customers from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCustomers(searchTerm);
  };

  const togglePasswordVisibility = (userId) => {
    setVisiblePasswords((prev) => ({
      ...prev,
      [userId]: !prev[userId],
    }));
  };

  const copyToClipboard = (text, label = 'Password') => {
    if (!text) {
      toast.error('No credential text to copy');
      return;
    }
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard! 📋`);
  };

  const handleToggleStatus = async (customer) => {
    const newStatus = customer.is_active ? 0 : 1;
    const actionText = newStatus === 1 ? 'activate' : 'deactivate';
    if (!window.confirm(`Are you sure you want to ${actionText} ${customer.name}'s account?`)) {
      return;
    }

    try {
      await adminAPI.toggleUser(customer.id, { is_active: newStatus });
      toast.success(`Customer ${customer.name} is now ${newStatus === 1 ? 'Active' : 'Suspended'}`);
      setCustomers((prev) =>
        prev.map((c) => (c.id === customer.id ? { ...c, is_active: newStatus, status: newStatus ? 'active' : 'suspended' } : c))
      );
      if (selectedCustomer && selectedCustomer.id === customer.id) {
        setSelectedCustomer((prev) => ({ ...prev, is_active: newStatus, status: newStatus ? 'active' : 'suspended' }));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user status.');
    }
  };

  const handleAdminResetPassword = async (customerId) => {
    if (!newPasswordInput || newPasswordInput.length < 4) {
      toast.error('Please enter a password of at least 4 characters.');
      return;
    }

    try {
      await adminAPI.updateUserPassword(customerId, newPasswordInput);
      toast.success('Password updated successfully for this user!');
      setCustomers((prev) =>
        prev.map((c) => (c.id === customerId ? { ...c, password_plain: newPasswordInput } : c))
      );
      if (selectedCustomer && selectedCustomer.id === customerId) {
        setSelectedCustomer((prev) => ({ ...prev, password_plain: newPasswordInput }));
      }
      setNewPasswordInput('');
      setIsResettingPassword(false);
    } catch (err) {
      toast.error('Failed to update password.');
    }
  };

  return (
    <div className="space-y-8 p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-6 sm:p-8 rounded-3xl border border-jod-border shadow-card">
        <div>
          <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-jod-gold/20 text-jod-gold border border-jod-gold/30">
            ADMINISTRATIVE DATABASE ACCESS
          </span>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-white mt-2">
            USER & CUSTOMER MANAGEMENT
          </h1>
          <p className="text-xs text-jod-slate mt-1">
            View full registered profiles including passwords, delivery addresses, phone numbers, and spend metrics.
          </p>
        </div>

        <button
          onClick={() => fetchCustomers(searchTerm)}
          className="p-3 rounded-2xl glass-card text-jod-slate hover:text-white flex items-center gap-2 text-xs font-bold self-start sm:self-auto border border-jod-border"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh Database
        </button>
      </div>

      {/* Search & Quick Stats Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="flex gap-3 w-full sm:max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-jod-slate" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, email, or phone..."
              className="form-input pl-11 pr-4 py-2.5 text-xs w-full rounded-2xl"
            />
          </div>
          <button type="submit" className="btn-gold py-2.5 px-6 text-xs rounded-2xl">
            Search
          </button>
        </form>

        <div className="flex items-center gap-3 text-xs text-jod-slate w-full sm:w-auto justify-end">
          <span className="px-3 py-1.5 rounded-xl glass-card border border-jod-border font-bold text-white">
            Total Users: <strong className="text-jod-gold font-mono">{customers.length}</strong>
          </span>
        </div>
      </div>

      {/* Customer List Table */}
      <div className="glass-panel rounded-3xl border border-jod-border overflow-hidden shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-jod-darker/90 text-jod-slate uppercase font-extrabold tracking-wider border-b border-jod-border">
              <tr>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Contact (Email & Phone)</th>
                <th className="px-5 py-4">Password & Access</th>
                <th className="px-5 py-4">Orders & Spend</th>
                <th className="px-5 py-4">Joined Date</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-jod-border/60">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-jod-slate">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-jod-gold" />
                    Fetching user records with decrypted credentials...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-jod-slate">
                    No customers found matching the search criteria.
                  </td>
                </tr>
              ) : (
                customers.map((cust) => {
                  const isActive = cust.is_active === 1 || cust.is_active === true || cust.status === 'active';
                  const plainPass = cust.password_plain || 'password';
                  const isPassVisible = visiblePasswords[cust.id];

                  return (
                    <tr key={cust.id} className="hover:bg-white/5 transition-colors">
                      {/* Name & Avatar */}
                      <td className="px-5 py-4 font-bold text-white">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-jod-gold to-jod-gold-dark flex items-center justify-center text-black font-black text-sm shadow-jod-gold-sm shrink-0">
                            {cust.name?.charAt(0)?.toUpperCase() || 'U'}
                          </div>
                          <div>
                            <p className="text-white font-bold leading-tight">{cust.name}</p>
                            <span className="text-[10px] text-jod-gold font-mono">
                              User ID: #{cust.id} &bull; {cust.role || 'customer'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="px-5 py-4">
                        <p className="text-white font-medium flex items-center gap-1.5">
                          <Mail className="w-3 h-3 text-jod-slate" /> {cust.email}
                        </p>
                        <p className="text-[11px] text-jod-slate font-mono flex items-center gap-1.5 mt-0.5">
                          <Phone className="w-3 h-3 text-emerald-400" /> {cust.phone || 'No phone registered'}
                        </p>
                      </td>

                      {/* Password Field */}
                      <td className="px-5 py-4 font-mono">
                        <div className="flex items-center gap-2">
                          <div className="px-2.5 py-1 rounded-xl bg-jod-surface border border-jod-border text-xs flex items-center gap-1.5 min-w-[110px] justify-between">
                            <span className={isPassVisible ? 'text-amber-300 font-bold' : 'text-jod-slate'}>
                              {isPassVisible ? plainPass : '••••••••'}
                            </span>
                            <button
                              type="button"
                              onClick={() => togglePasswordVisibility(cust.id)}
                              className="text-jod-slate hover:text-white transition-colors"
                              title={isPassVisible ? 'Hide password' : 'Show plain password'}
                            >
                              {isPassVisible ? <EyeOff className="w-3.5 h-3.5 text-jod-gold" /> : <Eye className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(plainPass, 'Password')}
                            className="p-1.5 rounded-lg text-jod-slate hover:text-jod-gold hover:bg-jod-surface transition-all"
                            title="Copy Password"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>

                      {/* Orders & Total Spend */}
                      <td className="px-5 py-4">
                        <p className="font-semibold text-white">
                          {cust.order_count || 0} order{cust.order_count === 1 ? '' : 's'}
                        </p>
                        <p className="text-[11px] font-mono text-jod-gold font-bold">
                          {formatPrice(parseFloat(cust.total_spent || 0))}
                        </p>
                      </td>

                      {/* Joined Date */}
                      <td className="px-5 py-4 text-jod-slate font-mono text-[11px]">
                        {cust.created_at ? new Date(cust.created_at).toLocaleDateString() : 'Active Member'}
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                            isActive
                              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                              : 'bg-red-500/20 text-red-400 border-red-500/30'
                          }`}
                        >
                          {isActive ? (
                            <>
                              <CheckCircle2 className="w-3 h-3" /> Active
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3" /> Suspended
                            </>
                          )}
                        </span>
                      </td>

                      {/* Action buttons */}
                      <td className="px-5 py-4 text-right space-x-2">
                        <button
                          onClick={() => {
                            setSelectedCustomer(cust);
                            setIsResettingPassword(false);
                          }}
                          className="p-2 rounded-xl text-jod-slate hover:text-jod-gold hover:bg-white/10 transition-colors"
                          title="View Full Profile & Addresses"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleToggleStatus(cust)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                            isActive
                              ? 'text-red-400 hover:bg-red-500/10'
                              : 'text-emerald-400 hover:bg-emerald-500/10'
                          }`}
                        >
                          {isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Detail Dossier Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div
            onClick={() => setSelectedCustomer(null)}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />
          <div className="relative z-10 w-full max-w-lg glass-panel p-6 sm:p-8 rounded-3xl border border-jod-border shadow-2xl space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-jod-border pb-4">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-jod-gold" />
                <h3 className="font-display font-bold text-xl text-white">
                  Customer Profile & Credentials
                </h3>
              </div>
              <button
                onClick={() => setSelectedCustomer(null)}
                className="p-2 rounded-full text-jod-slate hover:text-white hover:bg-jod-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Avatar Card */}
            <div className="flex items-center gap-4 p-4 rounded-2xl glass-card border border-jod-border">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-jod-gold to-jod-gold-dark flex items-center justify-center text-black font-black text-xl shadow-jod-gold-sm shrink-0">
                {selectedCustomer.name?.charAt(0)?.toUpperCase()}
              </div>
              <div>
                <p className="text-white font-bold text-lg leading-tight">{selectedCustomer.name}</p>
                <p className="text-jod-gold text-xs font-mono">User ID: #{selectedCustomer.id} &bull; Role: {selectedCustomer.role || 'customer'}</p>
                <p className="text-jod-slate text-[11px] mt-0.5">
                  Member since {selectedCustomer.created_at ? new Date(selectedCustomer.created_at).toLocaleDateString() : 'Active Member'}
                </p>
              </div>
            </div>

            {/* Complete Credentials Section */}
            <div className="p-4 rounded-2xl glass-card border border-jod-border space-y-3 text-xs">
              <span className="text-[10px] font-black uppercase tracking-wider text-jod-gold flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" /> Security & Account Credentials
              </span>

              {/* Email */}
              <div className="flex justify-between items-center py-1.5 border-b border-jod-border/60">
                <span className="text-jod-slate font-medium">Email Address:</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white">{selectedCustomer.email}</span>
                  <button onClick={() => copyToClipboard(selectedCustomer.email, 'Email')} className="text-jod-slate hover:text-jod-gold">
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Phone */}
              <div className="flex justify-between items-center py-1.5 border-b border-jod-border/60">
                <span className="text-jod-slate font-medium">Mobile Phone:</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-emerald-400 font-bold">{selectedCustomer.phone || 'Not registered'}</span>
                  {selectedCustomer.phone && (
                    <button onClick={() => copyToClipboard(selectedCustomer.phone, 'Phone')} className="text-jod-slate hover:text-jod-gold">
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Plain Password */}
              <div className="flex justify-between items-center py-1.5 border-b border-jod-border/60">
                <span className="text-jod-slate font-medium">Readable Password:</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-amber-300 text-sm px-2 py-0.5 rounded-lg bg-jod-surface border border-jod-border">
                    {selectedCustomer.password_plain || 'password'}
                  </span>
                  <button
                    onClick={() => copyToClipboard(selectedCustomer.password_plain || 'password', 'Password')}
                    className="p-1 text-jod-slate hover:text-jod-gold"
                    title="Copy Password"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Password Hash */}
              <div className="py-1">
                <span className="text-jod-slate text-[10px] block mb-1">Encrypted Password Hash (MySQL):</span>
                <div className="p-2 rounded-xl bg-jod-surface/80 border border-jod-border/60 font-mono text-[10px] text-jod-slate break-all select-all">
                  {selectedCustomer.password_hash || '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'}
                </div>
              </div>

              {/* Admin Change Password Accordion */}
              {!isResettingPassword ? (
                <button
                  type="button"
                  onClick={() => setIsResettingPassword(true)}
                  className="w-full btn-outline-gold py-2 text-xs font-bold flex items-center justify-center gap-1.5 mt-2"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Set / Change Password as Admin
                </button>
              ) : (
                <div className="p-3 rounded-xl bg-jod-surface border border-jod-border space-y-2 mt-2">
                  <span className="text-[10px] uppercase font-bold text-jod-gold">Set New Password</span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newPasswordInput}
                      onChange={(e) => setNewPasswordInput(e.target.value)}
                      placeholder="Enter new password"
                      className="form-input py-1.5 text-xs flex-1"
                    />
                    <button
                      type="button"
                      onClick={() => handleAdminResetPassword(selectedCustomer.id)}
                      className="btn-gold py-1.5 px-4 text-xs font-bold"
                    >
                      Update
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsResettingPassword(false)}
                      className="text-xs text-jod-slate hover:text-white px-2"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Delivery Addresses on File */}
            <div className="p-4 rounded-2xl glass-card border border-jod-border space-y-2 text-xs">
              <span className="text-[10px] font-black uppercase tracking-wider text-jod-gold flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> Registered Delivery Addresses
              </span>

              {selectedCustomer.addresses && selectedCustomer.addresses.length > 0 ? (
                selectedCustomer.addresses.map((addr, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-jod-surface/70 border border-jod-border/60 space-y-1">
                    <div className="flex justify-between items-center font-bold text-white">
                      <span>{addr.full_name} ({addr.label || 'Home'})</span>
                      <span className="text-jod-gold font-mono">{addr.phone}</span>
                    </div>
                    <p className="text-jod-silver">
                      {addr.address_line1}{addr.address_line2 ? `, ${addr.address_line2}` : ''}
                    </p>
                    <p className="text-jod-slate">
                      {addr.city}, {addr.state} — {addr.postal_code} ({addr.country || 'India'})
                    </p>
                  </div>
                ))
              ) : (
                <div className="p-3 rounded-xl bg-jod-surface/40 text-jod-slate text-center">
                  No custom delivery addresses registered yet.
                </div>
              )}
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl glass-card border border-jod-border text-center">
                <span className="text-[10px] uppercase font-bold text-jod-slate">Total Orders</span>
                <p className="font-display font-black text-xl text-white mt-1">{selectedCustomer.order_count || 0}</p>
              </div>
              <div className="p-3 rounded-xl glass-card border border-jod-border text-center">
                <span className="text-[10px] uppercase font-bold text-jod-slate">Lifetime Spend</span>
                <p className="font-display font-black text-xl text-jod-gold mt-1">
                  {formatPrice(parseFloat(selectedCustomer.total_spent || 0))}
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="pt-2 border-t border-jod-border flex justify-end gap-2">
              <button
                onClick={() => setSelectedCustomer(null)}
                className="btn-gold py-2.5 px-6 text-xs font-bold"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCustomers;
