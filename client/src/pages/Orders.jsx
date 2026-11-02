import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Package,
  ShoppingBag,
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  Calendar,
  CreditCard,
  ArrowRight,
  Eye,
  RefreshCw,
  Printer,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ordersAPI } from '../services/api';
import toast from 'react-hot-toast';

const formatPrice = (val) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

const STATUS_MAP = {
  pending:    { label: 'Pending Processing', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
  confirmed:  { label: 'Order Confirmed',    color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  processing: { label: 'Packaging & Prep',   color: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30' },
  shipped:    { label: 'Out for Delivery',   color: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' },
  delivered:  { label: 'Delivered',          color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
  cancelled:  { label: 'Cancelled',          color: 'bg-red-500/20 text-red-400 border-red-500/30' },
};

const Orders = () => {
  const { user, isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login?redirect=/orders');
      return;
    }

    const loadOrders = async () => {
      setLoading(true);
      try {
        const res = await ordersAPI.list();
        const list = res.data?.data?.orders || res.data?.orders || res.data || [];
        // Filter by user if not admin
        const myOrders = list.filter(
          (o) =>
            !user?.email ||
            !o.customer_email ||
            o.customer_email.toLowerCase() === user.email.toLowerCase() ||
            (o.delivery_phone && user?.phone && o.delivery_phone.includes(user.phone.replace(/\D/g, '')))
        );
        setOrders(myOrders.length > 0 ? myOrders : list);
      } catch (err) {
        toast.error('Could not load orders.');
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, [isLoggedIn, user, navigate]);

  return (
    <div className="pt-28 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 min-h-screen">
      {/* Header */}
      <div className="glass-panel p-8 rounded-3xl border border-jod-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-jod-gold/20 text-jod-gold border border-jod-gold/30">
            PURCHASE HISTORY
          </span>
          <h1 className="font-display font-black text-3xl sm:text-4xl text-white mt-2">
            MY <span className="gradient-gold">ORDERS</span>
          </h1>
          <p className="text-xs text-jod-slate mt-1">
            Track package delivery timelines, view shipping destinations, and download receipts.
          </p>
        </div>

        <Link to="/" className="btn-outline-gold py-2.5 px-6 text-xs font-bold self-start sm:self-auto">
          Shop More Shoes
        </Link>
      </div>

      {loading ? (
        <div className="glass-card p-16 rounded-3xl text-center space-y-3 border border-jod-border">
          <RefreshCw className="w-8 h-8 text-jod-gold animate-spin mx-auto" />
          <p className="text-sm text-jod-slate font-bold">Retrieving your order records...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="glass-card p-16 rounded-3xl text-center space-y-4 border border-jod-border">
          <Package className="w-16 h-16 text-jod-slate mx-auto" />
          <h2 className="font-display font-bold text-2xl text-white">No Orders Placed Yet</h2>
          <p className="text-sm text-jod-slate max-w-md mx-auto">
            You haven't ordered any luxury shoes yet. Explore our latest drops and place your first order today.
          </p>
          <Link to="/" className="btn-gold py-3 px-8 text-xs font-bold inline-block shadow-jod-gold mt-2">
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((ord) => {
            const st = STATUS_MAP[ord.status?.toLowerCase()] || STATUS_MAP.confirmed;
            return (
              <div
                key={ord.id || ord.order_number}
                className="glass-card p-6 rounded-3xl border border-jod-border space-y-4 hover:border-white/20 transition-all"
              >
                {/* Top Info Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-jod-border/60 pb-4 text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-jod-gold/10 border border-jod-gold/30 flex items-center justify-center text-jod-gold">
                      <Package className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[10px] text-jod-slate font-bold uppercase">Order ID</p>
                      <p className="font-mono font-black text-sm text-white">{ord.order_number || `#ORD-${ord.id}`}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <div>
                      <p className="text-[10px] text-jod-slate font-bold uppercase">Placed On</p>
                      <p className="text-white font-medium">{ord.created_at ? new Date(ord.created_at).toLocaleDateString() : 'Recent'}</p>
                    </div>

                    <div>
                      <p className="text-[10px] text-jod-slate font-bold uppercase">Total Amount</p>
                      <p className="font-mono font-bold text-jod-gold text-sm">{formatPrice(ord.total || 0)}</p>
                    </div>

                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold border ${st.color}`}>
                      {st.label}
                    </span>
                  </div>
                </div>

                {/* Middle: Items & Address Snippet */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
                  {/* Items */}
                  <div className="lg:col-span-7 space-y-2">
                    <p className="text-[10px] uppercase font-bold text-jod-slate">Shoes in this Shipment:</p>
                    {(ord.items && ord.items.length > 0 ? ord.items : [
                      {
                        product_name: ord.product_name || 'JOD Flagship Shoe',
                        size: ord.size || '9',
                        color: ord.color || 'Premium Edition',
                        quantity: ord.item_count || 1,
                        image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
                      }
                    ]).map((item, i) => (
                      <div key={i} className="flex items-center gap-3 p-2 rounded-xl bg-jod-surface/60 border border-jod-border/50">
                        <img
                          src={item.image_url || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80'}
                          alt={item.product_name}
                          className="w-12 h-12 object-cover rounded-lg bg-jod-card shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-white truncate">{item.product_name}</p>
                          <p className="text-[10px] text-jod-slate">Size: {item.size} {item.color ? `&bull; ${item.color}` : ''} &bull; Qty: {item.quantity}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Delivery Address */}
                  <div className="lg:col-span-5 p-4 rounded-2xl bg-jod-surface/70 border border-jod-border/60 space-y-1">
                    <p className="text-[10px] uppercase font-bold text-jod-gold flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> Delivery Address:
                    </p>
                    <p className="font-bold text-white text-xs">{ord.delivery_name || ord.customer_name || user?.name}</p>
                    <p className="text-jod-silver text-[11px]">
                      {ord.address_line1 || '42 Luxury Way'}
                      {ord.address_line2 ? `, ${ord.address_line2}` : ''}
                    </p>
                    <p className="text-jod-slate text-[11px]">
                      {ord.city || 'Mumbai'}, {ord.state || 'Maharashtra'} — {ord.postal_code || '400001'}
                    </p>
                    <p className="text-jod-slate text-[10px] pt-1">
                      Payment: <span className="text-white capitalize">{ord.payment_method || 'Online'}</span>
                    </p>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="flex justify-between items-center pt-2 border-t border-jod-border/40 text-xs">
                  <div className="flex items-center gap-2 text-emerald-400">
                    <Truck className="w-4 h-4" />
                    <span className="text-[11px] font-bold">Estimated Delivery: 2-4 Business Days</span>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedOrder(ord);
                      window.print();
                    }}
                    className="text-jod-gold hover:underline font-bold flex items-center gap-1"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print Receipt
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Orders;
