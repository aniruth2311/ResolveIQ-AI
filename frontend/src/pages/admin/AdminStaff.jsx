import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  PlusCircle,
  UserCheck,
  Search,
  Mail,
  Phone,
  Shield,
  Layers,
  X,
  Loader2,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const AdminStaff = () => {
  const toast = useToast();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    phone: '',
    department: 'Hardware & Equipment',
    specialization: '',
    max_assigned_issues: 15,
  });

  const fetchStaff = async () => {
    try {
      setLoading(true);
      const res = await api.get('/staff');
      setStaff(res.data);
    } catch (err) {
      toast.error('Failed to load staff roster.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/staff', formData);
      toast.success(`Staff account for ${formData.full_name} created successfully!`);
      setAddModalOpen(false);
      setFormData({
        full_name: '',
        email: '',
        password: '',
        phone: '',
        department: 'Hardware & Equipment',
        specialization: '',
        max_assigned_issues: 15,
      });
      fetchStaff();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to create staff account.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredStaff = staff.filter(
    (s) =>
      s.full_name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      s.department.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout
      title="Staff Directory & Capacity"
      subtitle="Provision technical support personnel, monitor ticket workload allocations, and manage specializations."
      actionButton={
        <button
          onClick={() => setAddModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs rounded-xl shadow-md transition-all"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Provision New Staff</span>
        </button>
      }
    >
      <div className="space-y-6">
        {/* Search Bar */}
        <div className="glass-panel p-4 rounded-2xl border border-dark-border max-w-md">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search staff by name, email, or department..."
              className="w-full bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none transition-all"
            />
          </div>
        </div>

        {/* Staff Grid */}
        {loading ? (
          <LoadingSpinner text="Retrieving staff personnel and active ticket telemetry..." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredStaff.map((s) => {
              const utilPercent = Math.min(
                Math.round((s.active_tickets / (s.max_assigned_issues || 15)) * 100),
                100
              );
              return (
                <div
                  key={s.id}
                  className="glass-panel p-5 rounded-2xl border border-dark-border space-y-4 hover:border-brand-500/40 transition-all"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-600 to-indigo-600 flex items-center justify-center font-bold text-white text-sm shadow-md">
                        {s.full_name ? s.full_name[0] : 'S'}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white">{s.full_name}</h3>
                        <p className="text-xs text-slate-400">{s.email}</p>
                      </div>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-400 font-semibold border border-sky-500/30">
                      Staff
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-300">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Department:</span>
                      <span className="font-semibold text-white">{s.department}</span>
                    </div>
                    {s.specialization && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">Specialization:</span>
                        <span className="font-medium text-slate-200 truncate max-w-[180px] text-right">
                          {s.specialization}
                        </span>
                      </div>
                    )}
                    {s.phone && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">Phone:</span>
                        <span className="text-slate-200">{s.phone}</span>
                      </div>
                    )}
                  </div>

                  {/* Workload Meter */}
                  <div className="pt-3 border-t border-dark-border/60 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-medium">Workload Utilization</span>
                      <span className="font-mono font-bold text-brand-400">{utilPercent}%</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          utilPercent > 80 ? 'bg-rose-500' : utilPercent > 50 ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${utilPercent}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>{s.active_tickets} Active / {s.max_assigned_issues} Max</span>
                      <span>{s.resolved_tickets} Resolved Total</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Create Staff Modal */}
        {addModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="bg-dark-surface border border-dark-border rounded-2xl max-w-lg w-full p-6 shadow-2xl relative">
              <button
                onClick={() => setAddModalOpen(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2 mb-4 text-brand-400 font-bold text-sm">
                <PlusCircle className="w-5 h-5" />
                Provision Support Specialist Account
              </div>

              <form onSubmit={handleCreateStaff} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.full_name}
                      onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                      placeholder="e.g., Alex Johnson"
                      className="w-full bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="alex@resolveiq.ai"
                      className="w-full bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                      Temporary Password *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="At least 6 characters"
                      className="w-full bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+1 (555) 000-0000"
                      className="w-full bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                      Department
                    </label>
                    <select
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="w-full bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                    >
                      <option value="Hardware & Equipment">Hardware & Equipment</option>
                      <option value="Software & Applications">Software & Applications</option>
                      <option value="Network & Connectivity">Network & Connectivity</option>
                      <option value="Security & Access">Security & Access</option>
                      <option value="Facilities & Maintenance">Facilities & Maintenance</option>
                      <option value="General Support">General Support</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                      Max Ticket Capacity
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={formData.max_assigned_issues}
                      onChange={(e) =>
                        setFormData({ ...formData, max_assigned_issues: parseInt(e.target.value, 10) })
                      }
                      className="w-full bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Technical Specialization
                  </label>
                  <input
                    type="text"
                    value={formData.specialization}
                    onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                    placeholder="e.g., Cisco routing, Mac hardware, Azure AD, PostgreSQL"
                    className="w-full bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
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
                    <span>Create Account</span>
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

export default AdminStaff;
