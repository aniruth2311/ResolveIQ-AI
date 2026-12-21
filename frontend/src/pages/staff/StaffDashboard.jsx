import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ListTodo,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Search,
  ArrowUpRight,
  Sparkles,
  Calendar,
  Layers,
  MapPin,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import PriorityBadge from '../../components/common/PriorityBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const StaffDashboard = () => {
  const { user } = useAuth();
  const toast = useToast();

  const [stats, setStats] = useState(null);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const fetchStaffData = async () => {
    try {
      setLoading(true);
      const [statsRes, issuesRes] = await Promise.all([
        api.get('/analytics/staff'),
        api.get('/issues?scope=assigned'),
      ]);
      setStats(statsRes.data);
      setIssues(issuesRes.data);
    } catch (err) {
      toast.error('Failed to load staff assigned tickets.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaffData();
  }, []);

  const filteredIssues = issues.filter((i) => {
    const matchesSearch =
      i.title.toLowerCase().includes(search.toLowerCase()) ||
      i.tracking_number.toLowerCase().includes(search.toLowerCase()) ||
      (i.reporter?.full_name && i.reporter.full_name.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus = statusFilter ? i.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  return (
    <DashboardLayout
      title={`Staff Dispatch: ${user?.full_name || 'Specialist'}`}
      subtitle="Investigate assigned platform tickets, consult AI resolution diagnostics, and deploy fixes."
    >
      <div className="space-y-6">
        {/* Metric Cards */}
        {loading ? (
          <LoadingSpinner text="Retrieving assigned tickets & workload metrics..." />
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="glass-panel p-5 rounded-2xl border border-dark-border">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">Assigned to Me</span>
                  <ListTodo className="w-4 h-4 text-brand-400" />
                </div>
                <div className="text-2xl sm:text-3xl font-black text-white">{stats?.assigned_to_me || 0}</div>
                <p className="text-[11px] text-slate-500 mt-1">Total active assignments</p>
              </div>

              <div className="glass-panel p-5 rounded-2xl border border-dark-border">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">In Progress</span>
                  <Clock className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-2xl sm:text-3xl font-black text-amber-400">
                  {stats?.in_progress || 0}
                </div>
                <p className="text-[11px] text-slate-500 mt-1">Actively investigating</p>
              </div>

              <div className="glass-panel p-5 rounded-2xl border border-dark-border">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">Pending Review</span>
                  <AlertTriangle className="w-4 h-4 text-sky-400" />
                </div>
                <div className="text-2xl sm:text-3xl font-black text-sky-400">
                  {stats?.pending_review || 0}
                </div>
                <p className="text-[11px] text-slate-500 mt-1">Awaiting diagnostics</p>
              </div>

              <div className="glass-panel p-5 rounded-2xl border border-dark-border">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">Resolved by Me</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl sm:text-3xl font-black text-emerald-400">
                  {stats?.resolved_by_me || 0}
                </div>
                <p className="text-[11px] text-slate-500 mt-1">Successfully closed</p>
              </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="glass-panel p-4 rounded-2xl border border-dark-border flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search assigned tickets by #, title, or reporter..."
                  className="w-full bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none transition-all"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none w-full sm:w-auto capitalize"
                >
                  <option value="">All Statuses</option>
                  <option value="assigned">Assigned</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>

            {/* Assigned Issues List */}
            {filteredIssues.length === 0 ? (
              <div className="glass-panel p-12 rounded-2xl text-center border border-dark-border">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-2" />
                <h3 className="text-base font-bold text-white mb-1">Queue is clear!</h3>
                <p className="text-xs text-slate-400">No open assigned tickets matching your criteria.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredIssues.map((issue) => (
                  <Link
                    key={issue.id}
                    to={`/staff/issues/${issue.id}`}
                    className="block glass-panel glass-panel-hover p-5 rounded-2xl border border-dark-border group transition-all"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-2">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="font-mono text-xs font-bold text-brand-400 bg-brand-950/60 border border-brand-800/40 px-2.5 py-1 rounded-lg">
                          {issue.tracking_number}
                        </span>
                        <StatusBadge status={issue.status} />
                        <PriorityBadge priority={issue.priority} />
                        {issue.category && (
                          <span className="text-xs text-slate-400 bg-dark-card border border-dark-border px-2 py-0.5 rounded-md">
                            {issue.category.name}
                          </span>
                        )}
                      </div>

                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(issue.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-base font-bold text-white group-hover:text-brand-300 transition-colors mb-1">
                          {issue.title}
                        </h3>
                        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-3">
                          {issue.description}
                        </p>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-800 group-hover:bg-brand-600 text-slate-400 group-hover:text-white transition-all shrink-0">
                        <ArrowUpRight className="w-4 h-4" />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2.5 border-t border-dark-border/60 text-xs text-slate-400">
                      <div className="flex items-center gap-4">
                        <span>
                          Reporter: <strong className="text-slate-200">{issue.reporter?.full_name}</strong> ({issue.reporter?.email})
                        </span>
                        {issue.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {issue.location}
                          </span>
                        )}
                      </div>

                      <span className="text-xs font-semibold text-brand-400 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        Open Workspace
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default StaffDashboard;
