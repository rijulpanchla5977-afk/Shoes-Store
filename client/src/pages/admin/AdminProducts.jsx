import React, { useState, useEffect } from 'react';
import {
  Plus, Edit, Trash2, Search, X, Package, Check, Sparkles,
  RefreshCw, Filter, Star, Crown, Layers, ArrowUpDown
} from 'lucide-react';
import { adminAPI, categoriesAPI } from '../../services/api';
import toast from 'react-hot-toast';

const CATEGORY_FALLBACKS = [
  { id: 1, name: 'Men', slug: 'men' },
  { id: 2, name: 'Women', slug: 'women' },
  { id: 3, name: 'Kids', slug: 'kids' },
  { id: 4, name: 'Premium', slug: 'premium' },
  { id: 5, name: 'Sports', slug: 'sports' },
  { id: 6, name: 'Running', slug: 'running' },
  { id: 7, name: 'Sneakers', slug: 'sneakers' },
  { id: 8, name: 'Casual', slug: 'casual' },
  { id: 9, name: 'Formal', slug: 'formal' },
];

const AdminProducts = () => {
  const [productList, setProductList] = useState([]);
  const [categories, setCategories] = useState(CATEGORY_FALLBACKS);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    category_id: 1,
    brand_id: 1,
    price: '',
    discount_pct: '0',
    stock_qty: '20',
    primary_image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
    description: '',
    sizes: '7, 8, 9, 10, 11',
    colors: 'Black, White, Crimson',
    is_featured: false,
    is_premium: false,
  });

  const fetchCategories = async () => {
    try {
      const res = await categoriesAPI.list();
      const list = res.data?.data || res.data || [];
      if (list.length > 0) setCategories(list);
    } catch {
      // Use fallback list
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.listProducts({ limit: 100 });
      const products = res.data?.data?.products || res.data?.products || res.data || [];
      setProductList(products);
    } catch (err) {
      toast.error('Failed to load products from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, []);

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      category_id: categories[0]?.id || 1,
      brand_id: 1,
      price: '',
      discount_pct: '0',
      stock_qty: '20',
      primary_image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
      description: '',
      sizes: '7, 8, 9, 10, 11',
      colors: 'Black, White, Crimson',
      is_featured: false,
      is_premium: false,
    });
    setModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    setEditingProduct(product);
    const cat = categories.find(
      (c) => c.id === product.category_id || c.name === product.category_name || c.slug === product.category_slug
    );

    const sizesStr = Array.isArray(product.sizes)
      ? product.sizes.join(', ')
      : typeof product.sizes === 'string'
      ? product.sizes
      : '7, 8, 9, 10, 11';

    const colorsStr = Array.isArray(product.colors)
      ? product.colors.join(', ')
      : typeof product.colors === 'string'
      ? product.colors
      : 'Black, White';

    setFormData({
      name: product.name || '',
      category_id: cat?.id || product.category_id || 1,
      brand_id: product.brand_id || 1,
      price: product.price || '',
      discount_pct: product.discount_pct || '0',
      stock_qty: product.stock_qty ?? product.stock ?? '15',
      primary_image: product.primary_image || product.image || '',
      description: product.description || '',
      sizes: sizesStr,
      colors: colorsStr,
      is_featured: Boolean(product.is_featured || product.isFeatured),
      is_premium: Boolean(product.is_premium || product.isPremium),
    });
    setModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.price) {
      toast.error('Product name and price are required.');
      return;
    }

    setSubmitting(true);
    const payload = {
      name: formData.name,
      category_id: Number(formData.category_id),
      brand_id: Number(formData.brand_id || 1),
      price: parseFloat(formData.price),
      discount_pct: parseFloat(formData.discount_pct || 0),
      stock_qty: parseInt(formData.stock_qty || 0, 10),
      primary_image: formData.primary_image,
      description: formData.description,
      sizes: formData.sizes
        ? formData.sizes.split(',').map((s) => s.trim()).filter(Boolean)
        : [],
      colors: formData.colors
        ? formData.colors.split(',').map((c) => c.trim()).filter(Boolean)
        : [],
      is_featured: formData.is_featured ? 1 : 0,
      is_premium: formData.is_premium ? 1 : 0,
    };

    try {
      if (editingProduct) {
        const id = editingProduct.id || editingProduct._id;
        await adminAPI.updateProduct(id, payload);
        toast.success(`Updated "${formData.name}" successfully!`);
      } else {
        await adminAPI.createProduct(payload);
        toast.success(`Product "${formData.name}" added to catalog!`);
      }
      setModalOpen(false);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving product to database.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Delete product "${name}" permanently from database?`)) {
      return;
    }
    try {
      await adminAPI.deleteProduct(id);
      toast.success(`Deleted "${name}"`);
      setProductList((prev) => prev.filter((p) => p.id !== id && p._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error deleting product.');
    }
  };

  const handleStockQuickUpdate = async (product, newStock) => {
    const stockVal = Math.max(0, parseInt(newStock, 10) || 0);
    const id = product.id || product._id;
    try {
      await adminAPI.updateProduct(id, { stock_qty: stockVal });
      toast.success(`Stock updated to ${stockVal}`);
      setProductList((prev) =>
        prev.map((p) => ((p.id === id || p._id === id) ? { ...p, stock_qty: stockVal } : p))
      );
    } catch {
      toast.error('Failed to update stock');
    }
  };

  const handlePriceQuickUpdate = async (product, newPrice) => {
    const priceVal = parseFloat(newPrice) || 0;
    const id = product.id || product._id;
    try {
      await adminAPI.updateProduct(id, { price: priceVal });
      toast.success(`Price updated to $${priceVal.toFixed(2)}`);
      setProductList((prev) =>
        prev.map((p) => ((p.id === id || p._id === id) ? { ...p, price: priceVal } : p))
      );
    } catch {
      toast.error('Failed to update price');
    }
  };

  const filtered = productList.filter((p) => {
    const matchesSearch =
      !searchTerm ||
      p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.brand_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category_name?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCat =
      selectedCategory === 'all' ||
      String(p.category_id) === String(selectedCategory) ||
      p.category_slug === selectedCategory;

    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-8 p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-6 sm:p-8 rounded-3xl border border-white/10">
        <div>
          <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-jod-gold/20 text-jod-gold border border-jod-gold/30">
            CATALOG MANAGEMENT
          </span>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-white mt-2">
            PRODUCTS & INVENTORY
          </h1>
          <p className="text-xs text-jod-slate mt-1">
            Manage your footwear store catalog with live MySQL persistence.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={fetchProducts}
            className="p-3 rounded-2xl glass-card text-jod-slate hover:text-white flex items-center gap-2 text-xs font-bold"
            title="Refresh Catalog"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={handleOpenAddModal}
            className="btn-gold py-2.5 px-5 text-xs flex items-center gap-2 shadow-jod-gold-sm"
          >
            <Plus className="w-4 h-4" /> ADD PRODUCT
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
              selectedCategory === 'all'
                ? 'bg-jod-gold text-black shadow-jod-gold-sm'
                : 'glass-card text-jod-silver hover:text-white'
            }`}
          >
            All Products ({productList.length})
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCategory(String(c.id))}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                selectedCategory === String(c.id)
                  ? 'bg-jod-gold text-black shadow-jod-gold-sm'
                  : 'glass-card text-jod-silver hover:text-white'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-jod-slate" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search catalog by name, brand..."
            className="form-input pl-11 pr-4 py-2.5 text-xs w-full"
          />
        </div>
      </div>

      {/* Product Catalog Grid / Table */}
      <div className="glass-panel rounded-3xl border border-white/10 overflow-hidden shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-jod-darker/90 text-jod-slate uppercase font-extrabold tracking-wider border-b border-white/10">
              <tr>
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4">Stock</th>
                <th className="px-6 py-4">Badges</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-jod-slate">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-jod-gold" />
                    Loading product catalog from SQL...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-jod-slate">
                    No products matched your criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((prod) => {
                  const id = prod.id || prod._id;
                  const img = prod.primary_image || prod.image;
                  const stock = prod.stock_qty ?? prod.stock ?? 0;
                  return (
                    <tr key={id} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4 font-bold text-white flex items-center gap-3">
                        <img
                          src={img}
                          alt={prod.name}
                          className="w-12 h-12 object-cover rounded-xl bg-jod-dark border border-white/10"
                        />
                        <div className="min-w-0">
                          <p className="truncate max-w-xs text-sm font-semibold">{prod.name}</p>
                          <p className="text-[10px] text-jod-slate">
                            {prod.brand_name || 'Antigravity'} &bull; SKU: #{id}
                          </p>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-jod-silver font-medium">
                        {prod.category_name || 'Footwear'}
                      </td>

                      <td className="px-6 py-4">
                        <span className="font-mono font-black text-white text-sm">
                          ${parseFloat(prod.price).toFixed(2)}
                        </span>
                        {prod.discount_pct > 0 && (
                          <span className="ml-2 text-[10px] text-emerald-400 font-bold">
                            -{prod.discount_pct}%
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            stock <= 5
                              ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                              : stock <= 15
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                              : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          }`}
                        >
                          {stock} in stock
                        </span>
                      </td>

                      <td className="px-6 py-4 space-x-1">
                        {prod.is_featured ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-jod-gold/20 text-jod-gold border border-jod-gold/30">
                            <Star className="w-3 h-3 fill-current" /> Featured
                          </span>
                        ) : null}
                        {prod.is_premium ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                            <Crown className="w-3 h-3" /> Premium
                          </span>
                        ) : null}
                      </td>

                      <td className="px-6 py-4 text-right space-x-2">
                        <button
                          onClick={() => handleOpenEditModal(prod)}
                          className="p-2 rounded-xl text-jod-slate hover:text-jod-gold hover:bg-white/10 transition-colors"
                          title="Edit Product"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(id, prod.name)}
                          className="p-2 rounded-xl text-jod-slate hover:text-red-400 hover:bg-red-500/10 transition-colors"
                          title="Delete Product"
                        >
                          <Trash2 className="w-4 h-4" />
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

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setModalOpen(false)}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />
          <div className="relative z-10 w-full max-w-2xl glass-panel p-6 sm:p-8 rounded-3xl border border-white/15 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="font-display font-bold text-xl text-white">
                  {editingProduct ? 'EDIT PRODUCT' : 'CREATE NEW PRODUCT'}
                </h3>
                <p className="text-xs text-jod-slate">
                  Changes will be saved directly to the MySQL database.
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full text-jod-slate hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-extrabold uppercase text-jod-silver">Product Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Nike Air Max Pulse"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="form-input mt-1 w-full text-sm py-2.5"
                  />
                </div>
                <div>
                  <label className="font-extrabold uppercase text-jod-silver">Department / Category *</label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    className="form-input mt-1 w-full text-sm py-2.5 bg-jod-dark"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="font-extrabold uppercase text-jod-silver">Price ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="149.99"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="form-input mt-1 w-full text-sm py-2.5"
                  />
                </div>
                <div>
                  <label className="font-extrabold uppercase text-jod-silver">Discount %</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    placeholder="0"
                    value={formData.discount_pct}
                    onChange={(e) => setFormData({ ...formData, discount_pct: e.target.value })}
                    className="form-input mt-1 w-full text-sm py-2.5"
                  />
                </div>
                <div>
                  <label className="font-extrabold uppercase text-jod-silver">Stock Quantity *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="25"
                    value={formData.stock_qty}
                    onChange={(e) => setFormData({ ...formData, stock_qty: e.target.value })}
                    className="form-input mt-1 w-full text-sm py-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="font-extrabold uppercase text-jod-silver">Primary Image URL *</label>
                <input
                  type="url"
                  required
                  placeholder="https://images.unsplash.com/photo-..."
                  value={formData.primary_image}
                  onChange={(e) => setFormData({ ...formData, primary_image: e.target.value })}
                  className="form-input mt-1 w-full text-xs py-2.5"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-extrabold uppercase text-jod-silver">Sizes (comma-separated)</label>
                  <input
                    type="text"
                    placeholder="7, 8, 9, 10, 11, 12"
                    value={formData.sizes}
                    onChange={(e) => setFormData({ ...formData, sizes: e.target.value })}
                    className="form-input mt-1 w-full text-xs py-2.5"
                  />
                </div>
                <div>
                  <label className="font-extrabold uppercase text-jod-silver">Colors (comma-separated)</label>
                  <input
                    type="text"
                    placeholder="Triple White, Core Black, Red"
                    value={formData.colors}
                    onChange={(e) => setFormData({ ...formData, colors: e.target.value })}
                    className="form-input mt-1 w-full text-xs py-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="font-extrabold uppercase text-jod-silver">Description</label>
                <textarea
                  rows="3"
                  placeholder="Detailed product highlights, cushioning tech, materials..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="form-input mt-1 w-full text-xs py-2.5 resize-none"
                />
              </div>

              {/* Toggles */}
              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_featured}
                    onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                    className="w-4 h-4 rounded border-jod-border bg-jod-dark text-jod-gold focus:ring-jod-gold"
                  />
                  <span className="font-semibold text-white text-xs">Mark as Featured</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_premium}
                    onChange={(e) => setFormData({ ...formData, is_premium: e.target.checked })}
                    className="w-4 h-4 rounded border-jod-border bg-jod-dark text-jod-gold focus:ring-jod-gold"
                  />
                  <span className="font-semibold text-white text-xs">Mark as Premium</span>
                </label>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl text-jod-silver hover:text-white glass-card"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-gold py-2.5 px-6 text-xs flex items-center gap-2"
                >
                  {submitting ? 'Saving...' : editingProduct ? 'UPDATE PRODUCT' : 'SAVE TO DATABASE'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
