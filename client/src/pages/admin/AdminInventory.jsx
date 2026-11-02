import React, { useState, useEffect } from 'react';
import { Boxes, AlertTriangle, Plus, Minus, Check, RefreshCw, Search } from 'lucide-react';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';

const AdminInventory = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.listProducts({ limit: 100 });
      const list = res.data?.data?.products || res.data?.products || res.data || [];
      setProducts(list);
    } catch (err) {
      toast.error('Failed to load inventory from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleStockAdjust = async (id, currentStock, delta) => {
    const newStock = Math.max(0, currentStock + delta);
    try {
      await adminAPI.updateProduct(id, { stock_qty: newStock });
      toast.success(`Stock updated to ${newStock}`);
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, stock_qty: newStock } : p))
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update stock');
    }
  };

  const handleStockSet = async (id, val) => {
    const newStock = Math.max(0, parseInt(val, 10) || 0);
    try {
      await adminAPI.updateProduct(id, { stock_qty: newStock });
      toast.success(`Stock set to ${newStock}`);
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, stock_qty: newStock } : p))
      );
    } catch (err) {
      toast.error('Failed to set stock');
    }
  };

  const filtered = products.filter((p) => {
    if (!searchTerm) return true;
    const s = searchTerm.toLowerCase();
    return (
      p.name?.toLowerCase().includes(s) ||
      p.category_name?.toLowerCase().includes(s) ||
      p.brand_name?.toLowerCase().includes(s)
    );
  });

  const lowStockItems = products.filter((p) => (p.stock_qty ?? 0) <= 5);

  return (
    <div className="space-y-8 p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-6 sm:p-8 rounded-3xl border border-white/10">
        <div>
          <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-amber-500/20 text-amber-400 border border-amber-500/30">
            WAREHOUSE & STOCK LEVEL
          </span>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-white mt-2">
            INVENTORY CONTROL
          </h1>
          <p className="text-xs text-jod-slate mt-1">
            Real-time stock balancing with automated database synchronization.
          </p>
        </div>

        <button
          onClick={fetchProducts}
          className="p-3 rounded-2xl glass-card text-jod-slate hover:text-white flex items-center gap-2 text-xs font-bold self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {/* Low stock warning */}
      {lowStockItems.length > 0 && (
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs font-bold">
          <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
          <span>
            CRITICAL STOCK ALERT: {lowStockItems.length} footwear item{lowStockItems.length === 1 ? '' : 's'} are below threshold (&le; 5 pairs left).
          </span>
        </div>
      )}

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-jod-slate" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Filter inventory by shoe name or department..."
          className="form-input pl-11 pr-4 py-2.5 text-xs w-full"
        />
      </div>

      {/* Inventory Table */}
      <div className="glass-panel rounded-3xl border border-white/10 overflow-hidden shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-jod-darker/90 text-jod-slate uppercase font-extrabold tracking-wider border-b border-white/10">
              <tr>
                <th className="px-6 py-4">Shoe Model</th>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Available Stock</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Adjust Stock Quantity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-jod-slate">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-jod-gold" />
                    Fetching inventory from SQL...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-jod-slate">
                    No footwear matched your search.
                  </td>
                </tr>
              ) : (
                filtered.map((prod) => {
                  const stock = prod.stock_qty ?? 0;
                  const isLow = stock <= 5;
                  return (
                    <tr key={prod.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4 font-bold text-white flex items-center gap-3">
                        <img
                          src={prod.primary_image || prod.image}
                          alt={prod.name}
                          className="w-10 h-10 object-cover rounded-xl bg-jod-dark border border-white/10"
                        />
                        <div>
                          <p className="truncate max-w-xs">{prod.name}</p>
                          <p className="text-[10px] text-jod-slate">SKU #{prod.id}</p>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-jod-silver">
                        {prod.category_name || 'Footwear'}
                      </td>

                      <td className="px-6 py-4 font-mono font-black text-white text-base">
                        {stock}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                            isLow
                              ? 'bg-red-500/20 text-red-400 border-red-500/30'
                              : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                          }`}
                        >
                          {isLow ? 'Low Stock' : 'Optimal'}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleStockAdjust(prod.id, stock, -1)}
                            disabled={stock <= 0}
                            className="w-8 h-8 rounded-lg glass-card flex items-center justify-center text-jod-silver hover:text-white disabled:opacity-30"
                            title="-1"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-12 text-center font-mono font-bold text-white text-xs">
                            {stock}
                          </span>
                          <button
                            onClick={() => handleStockAdjust(prod.id, stock, 1)}
                            className="w-8 h-8 rounded-lg glass-card flex items-center justify-center text-jod-silver hover:text-white"
                            title="+1"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleStockAdjust(prod.id, stock, 10)}
                            className="px-2.5 py-1.5 rounded-lg glass-card text-[11px] font-mono font-bold text-jod-gold hover:border-jod-gold/40"
                            title="+10"
                          >
                            +10
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminInventory;
