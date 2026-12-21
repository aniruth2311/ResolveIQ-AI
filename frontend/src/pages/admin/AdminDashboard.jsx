import React, { useState, useEffect } from 'react';
import {
  Users,
  Briefcase,
  Layers,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Download,
  Sparkles,
  TrendingUp,
  Activity,
  AlertCircle,
  Shield,
  ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

const AdminDashboard = () => {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [aiInsights, setAiInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [analyticsRes, insightsRes] = await Promise.all([
          api.get('/analytics/admin'),
          api.get('/ai/insights'),
        ]);
        setData(analyticsRes.data);
        setAiInsights(insightsRes.data);
      } catch (err) {
        toast.error('Failed to load administrative analytics.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleExportCSV = async () => {
    try {
      setExporting(true);
      const res = await api.get('/analytics/export-report', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `ResolveIQ_Report_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Report downloaded successfully!');
    } catch (err) {
      toast.error('Failed to export CSV report.');
    } finally {
      setExporting(false);
    }
  };

  const stats = data?.stats;

  return (
    <DashboardLayout
      title="Platform Operations Center"
      subtitle="Executive telemetry, real-time ticket volume, AI insights, and staff workload distribution."
      actionButton={
        <button
          onClick={handleExportCSV}
          disabled={exporting}
          className="flex items-center gap-2 px-4 py-2 bg-dark-card border border-dark-border hover:border-brand-500 text-slate-200 hover:text-white text-xs font-semibold rounded-xl shadow-md transition-all"
        >
          <Download className="w-4 h-4 text-brand-400" />
          <span>{exporting ? 'Generating...' : 'Export Telemetry CSV'}</span>
        </button>
      }
    >
      {loading ? (
        <LoadingSpinner text="Computing enterprise analytics and predictive insights..." />
      ) : (
        <div className="space-y-8">
          {/* Executive KPI Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="glass-panel p-5 rounded-2xl border border-dark-border">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Total Platform Tickets</span>
                <Layers className="w-4 h-4 text-brand-400" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-white">{stats?.total_issues || 0}</div>
              <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 mt-1 font-medium">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>{stats?.resolution_rate_percent}% Resolution Rate</span>
              </div>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-dark-border">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Active In Progress</span>
                <Clock className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-amber-400">
                {stats?.in_progress_issues || 0}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                {stats?.assigned_issues || 0} assigned & queued
              </p>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-dark-border">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Resolved Tickets</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-400">
                {stats?.resolved_issues || 0}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Avg: {stats?.avg_resolution_hours || 0} hrs / ticket
              </p>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-dark-border">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Personnel</span>
                <Users className="w-4 h-4 text-sky-400" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-sky-400">
                {stats?.total_staff || 0} <span className="text-xs text-slate-400 font-normal">Staff</span> / {stats?.total_users || 0} <span className="text-xs text-slate-400 font-normal">Users</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Active user accounts</p>
            </div>
          </div>

          {/* AI Executive Operations Insights Card */}
          {aiInsights && (
            <div className="glass-panel p-6 rounded-2xl border border-brand-800/40 bg-gradient-to-r from-brand-950/40 via-dark-surface to-indigo-950/30">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 text-brand-300 font-bold text-sm">
                  <Sparkles className="w-4 h-4 text-brand-400" />
                  AI Executive Platform Intelligence
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30">
                  Gemini Synthesis
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed mb-4">
                {aiInsights.executive_summary}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {aiInsights.key_bottlenecks?.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-black/40 border border-amber-900/40 space-y-1.5">
                    <span className="font-bold text-amber-300 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Identified Bottlenecks:
                    </span>
                    <ul className="list-disc list-inside space-y-1 text-slate-300 text-[11px]">
                      {aiInsights.key_bottlenecks.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {aiInsights.workload_recommendations?.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-black/40 border border-brand-900/40 space-y-1.5">
                    <span className="font-bold text-brand-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      AI Optimization Directives:
                    </span>
                    <ul className="list-disc list-inside space-y-1 text-slate-300 text-[11px]">
                      {aiInsights.workload_recommendations.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Interactive Recharts Analytics Visuals */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 1. Monthly Trends Area Chart */}
            <div className="glass-panel p-5 rounded-2xl border border-dark-border">
              <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-4 flex items-center justify-between">
                <span>Monthly Influx vs Resolutions</span>
                <span className="text-[10px] text-slate-500">Last 6 Months</span>
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data?.trends || []}>
                    <defs>
                      <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f293d" />
                    <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#111827', borderColor: '#1f293d', borderRadius: '12px', fontSize: '12px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                    <Area type="monotone" dataKey="total" stroke="#6366f1" fillOpacity={1} fill="url(#colorTotal)" name="Reported Tickets" />
                    <Area type="monotone" dataKey="resolved" stroke="#10b981" fillOpacity={1} fill="url(#colorResolved)" name="Resolved Tickets" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 2. Category Distribution Donut */}
            <div className="glass-panel p-5 rounded-2xl border border-dark-border">
              <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-4">
                Category Distribution
              </h3>
              <div className="h-64 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data?.categories || []}
                      dataKey="count"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={4}
                    >
                      {(data?.categories || []).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#111827', borderColor: '#1f293d', borderRadius: '12px', fontSize: '12px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 3. Status Distribution Bar Chart */}
            <div className="glass-panel p-5 rounded-2xl border border-dark-border">
              <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-4">
                Tickets by Status Stage
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.statuses || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f293d" />
                    <XAxis dataKey="status" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#111827', borderColor: '#1f293d', borderRadius: '12px', fontSize: '12px' }}
                    />
                    <Bar dataKey="count" fill="#4f46e5" radius={[6, 6, 0, 0]} name="Ticket Count" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 4. Staff Workload & Capacity */}
            <div className="glass-panel p-5 rounded-2xl border border-dark-border">
              <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-4">
                Staff Workload & Utilization
              </h3>
              <div className="space-y-4 max-h-64 overflow-y-auto pr-1">
                {(data?.staff_workload || []).map((st) => (
                  <div key={st.staff_id} className="p-3 rounded-xl bg-dark-card border border-dark-border space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-white mr-2">{st.name}</span>
                        <span className="text-[10px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full">
                          {st.department}
                        </span>
                      </div>
                      <span className="font-mono text-brand-400 font-bold">{st.utilization_percent}%</span>
                    </div>

                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          st.utilization_percent > 85 ? 'bg-rose-500' : st.utilization_percent > 50 ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(st.utilization_percent, 100)}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-500">
                      <span>{st.active_issues} Active / {st.max_capacity} Max</span>
                      <span>{st.resolved_issues} Resolved Lifetime</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AdminDashboard;
