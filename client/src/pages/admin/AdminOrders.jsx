import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  CheckCircle2,
  Clock,
  XCircle,
  Eye,
  RefreshCw,
  Search,
  Truck,
  Package,
  Calendar,
  ChevronRight,
  X,
  MapPin,
  Phone,
  CreditCard,
  Printer,
} from 'lucide-react';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';

const formatPrice = (val) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

const STATUS_CONFIG = {
  pending:    { label: 'Pending',    color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
  confirmed:  { label: 'Confirmed',  color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  processing: { label: 'Processing', color: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30' },
  shipped:    { label: 'Shipped',    color: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' },
  delivered:  { label: 'Delivered',  color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
  cancelled:  { label: 'Cancelled',  color: 'bg-red-500/20 text-red-400 border-red-500/30' },
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [activeOrder, setActiveOrder] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.listOrders({ limit: 100 });
      const list = res.data?.data?.orders || res.data?.orders || res.data || [];
      setOrders(list);
    } catch (err) {
      toast.error('Failed to load orders from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await adminAPI.updateOrder(orderId, { status: newStatus });
      toast.success(`Order #${orderId} marked as ${newStatus.toUpperCase()}! 🚚`);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId || o.order_number === orderId ? { ...o, status: newStatus } : o))
      );
      if (activeOrder && (activeOrder.id === orderId || activeOrder.order_number === orderId)) {
        setActiveOrder((prev) => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update order status.');
    }
  };

  const filteredOrders = orders.filter((o) => {
    const s = searchTerm.toLowerCase();
    const matchesSearch =
      !searchTerm ||
      o.order_number?.toLowerCase().includes(s) ||
      o.customer_name?.toLowerCase().includes(s) ||
      o.customer_email?.toLowerCase().includes(s) ||
      o.city?.toLowerCase().includes(s) ||
      o.delivery_name?.toLowerCase().includes(s);

    const matchesStatus =
      selectedStatus === 'all' || o.status?.toLowerCase() === selectedStatus.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-8 p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-6 sm:p-8 rounded-3xl border border-jod-border shadow-card">
        <div>
          <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-jod-gold/20 text-jod-gold border border-jod-gold/30">
            FULFILLMENT OPERATIONS
          </span>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-white mt-2">
            ORDER & DELIVERY MANAGEMENT
          </h1>
          <p className="text-xs text-jod-slate mt-1">
            Track customer purchases, delivery addresses, payment methods, and live shipment fulfillment.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          className="p-3 rounded-2xl glass-card text-jod-slate hover:text-white flex items-center gap-2 text-xs font-bold self-start sm:self-auto border border-jod-border"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh Orders
        </button>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold capitalize transition-all ${
                selectedStatus === st
                  ? 'bg-jod-gold text-black shadow-jod-gold-sm'
                  : 'glass-card text-jod-silver hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-jod-slate" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by order #, name, city..."
            className="form-input pl-11 pr-4 py-2 text-xs w-full rounded-2xl"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="glass-panel rounded-3xl border border-jod-border overflow-hidden shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-jod-darker/90 text-jod-slate uppercase font-extrabold tracking-wider border-b border-jod-border">
              <tr>
                <th className="px-5 py-4">Order #</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Delivery Address</th>
                <th className="px-5 py-4">Payment Method</th>
                <th className="px-5 py-4">Total</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Update Fulfillment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-jod-border/60">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-jod-slate">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-jod-gold" />
                    Fetching live orders and delivery destinations...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-jod-slate">
                    No orders found matching the filter.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((ord) => {
                  const conf = STATUS_CONFIG[ord.status?.toLowerCase()] || STATUS_CONFIG.pending;
                  const orderId = ord.id || ord.order_number;

                  return (
                    <tr key={orderId} className="hover:bg-white/5 transition-colors">
                      {/* Order Number */}
                      <td className="px-5 py-4 font-mono font-bold text-jod-gold">
                        <button
                          onClick={() => setActiveOrder(ord)}
                          className="hover:underline flex items-center gap-1.5"
                        >
                          <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate max-w-[130px]">{ord.order_number || `#ORD-${ord.id}`}</span>
                        </button>
                      </td>

                      {/* Customer */}
                      <td className="px-5 py-4">
                        <p className="font-bold text-white">{ord.customer_name || ord.delivery_name || 'Customer'}</p>
                        <p className="text-[10px] text-jod-slate truncate max-w-[150px]">{ord.customer_email || 'Verified Buyer'}</p>
                      </td>

                      {/* Delivery Address */}
                      <td className="px-5 py-4">
                        <div className="flex items-start gap-1.5 max-w-[200px]">
                          <MapPin className="w-3.5 h-3.5 text-jod-gold shrink-0 mt-0.5" />
                          <div className="text-[11px] truncate">
                            <p className="text-white font-medium truncate">
                              {ord.city || 'Mumbai'}, {ord.state || 'Maharashtra'}
                            </p>
                            <p className="text-jod-slate text-[10px] truncate">
                              {ord.address_line1 || '42 Luxury Way'} &bull; {ord.postal_code || '400001'}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Payment Method */}
                      <td className="px-5 py-4">
                        <span className="font-semibold text-white capitalize text-[11px]">
                          {ord.payment_method || 'Credit/Debit Card'}
                        </span>
                        <p className="text-[10px] text-emerald-400 font-bold uppercase">
                          {ord.payment_status || 'Paid'}
                        </p>
                      </td>

                      {/* Total */}
                      <td className="px-5 py-4">
                        <span className="font-mono font-black text-jod-gold text-sm">
                          {formatPrice(parseFloat(ord.total || 0))}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold border ${conf.color}`}>
                          {conf.label}
                        </span>
                      </td>

                      {/* Update Fulfillment Selector */}
                      <td className="px-5 py-4 text-right">
                        <select
                          value={ord.status?.toLowerCase() || 'pending'}
                          onChange={(e) => handleStatusChange(ord.id || ord.order_number, e.target.value)}
                          className="form-input py-1.5 px-3 text-xs rounded-xl bg-jod-dark text-white border-white/10 cursor-pointer"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      {activeOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div
            onClick={() => setActiveOrder(null)}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />
          <div className="relative z-10 w-full max-w-lg glass-panel p-6 sm:p-8 rounded-3xl border border-jod-border shadow-2xl space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-jod-border pb-4">
              <div>
                <h3 className="font-display font-bold text-xl text-white">
                  Order Details: {activeOrder.order_number || `#${activeOrder.id}`}
                </h3>
                <p className="text-xs text-jod-slate">
                  Placed on {activeOrder.created_at ? new Date(activeOrder.created_at).toLocaleString() : 'Recent'}
                </p>
              </div>
              <button
                onClick={() => setActiveOrder(null)}
                className="p-2 rounded-full text-jod-slate hover:text-white hover:bg-jod-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Customer Info Card */}
              <div className="p-4 rounded-2xl glass-card border border-jod-border space-y-1">
                <p className="font-extrabold uppercase text-jod-gold text-[10px] tracking-wider">
                  Customer & Buyer Info
                </p>
                <p className="text-white font-bold text-sm">{activeOrder.customer_name || activeOrder.delivery_name}</p>
                <p className="text-jod-silver">{activeOrder.customer_email || 'Customer on File'}</p>
                <p className="text-jod-slate font-mono">
                  Phone: {activeOrder.customer_phone || activeOrder.delivery_phone || '+91 9876543210'}
                </p>
              </div>

              {/* Delivery Address Card */}
              <div className="p-4 rounded-2xl glass-card border border-jod-gold/50 space-y-1">
                <p className="font-extrabold uppercase text-jod-gold text-[10px] tracking-wider flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> Full Delivery Address
                </p>
                <p className="text-white font-bold">{activeOrder.delivery_name || activeOrder.customer_name}</p>
                <p className="text-jod-silver">
                  {activeOrder.address_line1 || '42 Luxury Way'}
                  {activeOrder.address_line2 ? `, ${activeOrder.address_line2}` : ''}
                </p>
                <p className="text-jod-slate">
                  {activeOrder.city || 'Mumbai'}, {activeOrder.state || 'Maharashtra'} — <span className="font-mono text-white">{activeOrder.postal_code || '400001'}</span>
                </p>
                <p className="text-jod-slate">
                  Country: {activeOrder.country || 'India'}
                </p>
              </div>

              {/* Payment & Total */}
              <div className="p-4 rounded-2xl glass-card border border-jod-border space-y-2">
                <p className="font-extrabold uppercase text-jod-gold text-[10px] tracking-wider">
                  Payment Breakdown
                </p>
                <div className="flex justify-between items-center text-sm font-bold text-white">
                  <span>Grand Total</span>
                  <span className="font-mono text-lg text-jod-gold">
                    {formatPrice(parseFloat(activeOrder.total || 0))}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-jod-slate">
                  <span>Payment Method:</span>
                  <span className="capitalize font-bold text-white">{activeOrder.payment_method || 'Credit/Debit Card'}</span>
                </div>
                <div className="flex justify-between text-xs text-jod-slate">
                  <span>Payment Status:</span>
                  <span className="capitalize font-bold text-emerald-400">
                    {activeOrder.payment_status || 'Paid'}
                  </span>
                </div>
              </div>

              {/* Status Update Control */}
              <div>
                <label className="font-extrabold uppercase text-jod-silver block mb-1">
                  Update Delivery / Fulfillment Status
                </label>
                <select
                  value={activeOrder.status?.toLowerCase() || 'pending'}
                  onChange={(e) => handleStatusChange(activeOrder.id || activeOrder.order_number, e.target.value)}
                  className="form-input w-full py-2.5 px-3 text-xs rounded-xl bg-jod-dark text-white border-jod-border"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="processing">Processing & Packaged</option>
                  <option value="shipped">Shipped & Out for Delivery</option>
                  <option value="delivered">Delivered to Address</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            <div className="pt-3 border-t border-jod-border flex justify-between items-center">
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-outline-gold py-2 px-4 text-xs font-bold flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Print Order Sheet
              </button>
              <button
                onClick={() => setActiveOrder(null)}
                className="btn-gold py-2 px-5 text-xs font-bold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
