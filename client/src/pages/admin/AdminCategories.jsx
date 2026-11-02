import React, { useState, useEffect } from 'react';
import { Layers, Plus, Trash2, Edit, RefreshCw, X, FolderTree, Tag, Check, AlertCircle } from 'lucide-react';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    image_url: '',
    sort_order: 0,
  });

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.listCategories();
      const list = res.data?.data || res.data || [];
      setCategories(list);
    } catch (err) {
      toast.error('Failed to load categories from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleOpenAdd = () => {
    setEditingCat(null);
    setFormData({
      name: '',
      slug: '',
      description: '',
      image_url: '',
      sort_order: categories.length + 1,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (cat) => {
    setEditingCat(cat);
    setFormData({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || '',
      image_url: cat.image_url || '',
      sort_order: cat.sort_order || 0,
    });
    setModalOpen(true);
  };

  const handleNameChange = (e) => {
    const name = e.target.value;
    const autoSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    setFormData((prev) => ({
      ...prev,
      name,
      slug: editingCat ? prev.slug : autoSlug,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('Category name is required.');
      return;
    }

    setSaving(true);
    try {
      if (editingCat) {
        await adminAPI.updateCategory(editingCat.id, formData);
        toast.success(`Category "${formData.name}" updated successfully!`);
      } else {
        await adminAPI.createCategory(formData);
        toast.success(`Category "${formData.name}" created in database!`);
      }
      setModalOpen(false);
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving category.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"? Products in this category may be affected.`)) {
      return;
    }
    try {
      await adminAPI.deleteCategory(cat.id);
      toast.success(`Category "${cat.name}" deleted.`);
      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete category.');
    }
  };

  return (
    <div className="space-y-8 p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-6 sm:p-8 rounded-3xl border border-white/10">
        <div>
          <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-jod-gold/20 text-jod-gold border border-jod-gold/30">
            TAXONOMY CONTROL
          </span>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-white mt-2">
            CATEGORY MANAGEMENT
          </h1>
          <p className="text-xs text-jod-slate mt-1">
            Manage shoe departments (Men, Women, Kids, Premium, etc.) and catalog taxonomy.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchCategories}
            className="p-3 rounded-2xl glass-card text-jod-slate hover:text-white flex items-center gap-2 text-xs font-bold"
            title="Refresh from SQL"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={handleOpenAdd}
            className="btn-gold py-2.5 px-5 text-xs flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> ADD CATEGORY
          </button>
        </div>
      </div>

      {/* Grid of Categories */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-44 glass-panel rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="glass-panel p-12 text-center rounded-3xl border border-white/10">
          <FolderTree className="w-12 h-12 text-jod-slate mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">No categories found</h3>
          <p className="text-xs text-jod-slate mt-1 mb-4">Get started by creating your first footwear category.</p>
          <button onClick={handleOpenAdd} className="btn-gold py-2 px-4 text-xs">
            Create Category
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="glass-panel rounded-2xl border border-white/10 p-6 flex flex-col justify-between hover:border-jod-gold/40 transition-all group"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="w-10 h-10 rounded-xl bg-jod-gold/15 border border-jod-gold/30 flex items-center justify-center text-jod-gold">
                    <Tag className="w-5 h-5" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/5 text-jod-silver border border-white/10">
                    {cat.product_count || 0} Products
                  </span>
                </div>

                <h3 className="font-display font-black text-xl text-white mt-4 group-hover:text-jod-gold transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs font-mono text-jod-slate mt-0.5">/{cat.slug}</p>
                <p className="text-xs text-jod-slate mt-2 line-clamp-2">
                  {cat.description || 'No description provided.'}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-white/5 flex items-center justify-between">
                <span className="text-[10px] text-jod-slate font-mono">
                  ID: #{cat.id}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(cat)}
                    className="p-2 rounded-lg text-jod-slate hover:text-jod-gold hover:bg-white/5"
                    title="Edit Category"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(cat)}
                    className="p-2 rounded-lg text-jod-slate hover:text-red-400 hover:bg-red-500/10"
                    title="Delete Category"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setModalOpen(false)}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />
          <div className="relative z-10 w-full max-w-md glass-panel p-6 sm:p-8 rounded-3xl border border-white/15 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="font-display font-bold text-xl text-white">
                {editingCat ? 'EDIT CATEGORY' : 'ADD NEW CATEGORY'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full text-jod-slate hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-extrabold uppercase text-jod-silver">Category Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Men, Premium, Running"
                  value={formData.name}
                  onChange={handleNameChange}
                  className="form-input mt-1 w-full text-sm py-2.5"
                />
              </div>

              <div>
                <label className="font-extrabold uppercase text-jod-silver">URL Slug *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. men, premium, running"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  className="form-input mt-1 w-full font-mono text-xs py-2.5"
                />
              </div>

              <div>
                <label className="font-extrabold uppercase text-jod-silver">Description</label>
                <textarea
                  rows="3"
                  placeholder="Brief description for catalog filters and SEO..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="form-input mt-1 w-full text-xs py-2.5 resize-none"
                />
              </div>

              <div>
                <label className="font-extrabold uppercase text-jod-silver">Cover Image URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  className="form-input mt-1 w-full text-xs py-2.5"
                />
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
                  disabled={saving}
                  className="btn-gold py-2.5 px-6 text-xs flex items-center gap-2"
                >
                  {saving ? 'Saving...' : editingCat ? 'UPDATE' : 'CREATE CATEGORY'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategories;
