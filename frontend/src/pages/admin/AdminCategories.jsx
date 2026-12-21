import React, { useState, useEffect } from 'react';
import {
  FolderTree,
  PlusCircle,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  X,
  Loader2,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const AdminCategories = () => {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    icon: 'Folder',
  });

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await api.get('/categories');
      setCategories(res.data);
    } catch (err) {
      toast.error('Failed to load categories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    setSubmitting(true);
    try {
      const res = await api.post('/categories', formData);
      setCategories((prev) => [...prev, res.data]);
      toast.success('Category created successfully!');
      setAddModalOpen(false);
      setFormData({ name: '', description: '', icon: 'Folder' });
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to create category.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (cat) => {
    try {
      const res = await api.put(`/categories/${cat.id}`, {
        is_active: !cat.is_active,
      });
      setCategories((prev) => prev.map((c) => (c.id === cat.id ? res.data : c)));
      toast.success('Category status updated.');
    } catch (err) {
      toast.error('Failed to update category.');
    }
  };

  return (
    <DashboardLayout
      title="Issue Category Architecture"
      subtitle="Define and configure classification taxonomy for AI triage and support team specialization."
      actionButton={
        <button
          onClick={() => setAddModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs rounded-xl shadow-md transition-all"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Category</span>
        </button>
      }
    >
      <div className="space-y-6">
        {loading ? (
          <LoadingSpinner text="Retrieving classification categories..." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {categories.map((c) => (
              <div
                key={c.id}
                className="glass-panel p-5 rounded-2xl border border-dark-border flex flex-col justify-between space-y-4 hover:border-brand-500/40 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-base text-white">{c.name}</span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        c.is_active
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                      }`}
                    >
                      {c.is_active ? 'Active' : 'Disabled'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {c.description || 'No description configured.'}
                  </p>
                </div>

                <div className="pt-3 border-t border-dark-border/60 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-500">ID #{c.id}</span>
                  <button
                    onClick={() => handleToggleActive(c)}
                    className="text-xs font-semibold text-slate-400 hover:text-white transition-colors"
                  >
                    {c.is_active ? 'Disable' : 'Enable'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create Category Modal */}
        {addModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="bg-dark-surface border border-dark-border rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
              <button
                onClick={() => setAddModalOpen(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2 mb-4 text-brand-400 font-bold text-sm">
                <FolderTree className="w-5 h-5" />
                Define New Category
              </div>

              <form onSubmit={handleCreateCategory} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Cloud & Virtualization"
                    className="w-full bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Description & Scope
                  </label>
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Define which issues belong in this category so AI can classify accurately..."
                    className="w-full bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl p-3 text-xs text-white focus:outline-none resize-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-dark-border">
                  <button
                    type="button"
                    onClick={() => setAddModalOpen(false)}
                    className="px-4 py-2 bg-slate-800 text-slate-300 hover:text-white rounded-xl text-xs font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-semibold shadow-md flex items-center gap-1.5"
                  >
                    {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Save Category</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminCategories;
