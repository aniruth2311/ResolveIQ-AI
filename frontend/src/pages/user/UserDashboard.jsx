import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  Search,
  Filter,
  Clock,
  CheckCircle2,
  AlertCircle,
  Layers,
  ArrowUpRight,
  Sparkles,
  MapPin,
  Calendar,
  User,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import PriorityBadge from '../../components/common/PriorityBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import CreateIssueModal from './CreateIssueModal';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const UserDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, issuesRes] = await Promise.all([
        api.get('/analytics/user'),
        api.get('/issues?scope=mine'),
      ]);
      setStats(statsRes.data);
      setIssues(issuesRes.data);
    } catch (err) {
      console.error('Failed to load user dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const filteredIssues = issues.filter((issue) => {
    const matchesSearch =
      issue.title.toLowerCase().includes(search.toLowerCase()) ||
      issue.tracking_number.toLowerCase().includes(search.toLowerCase()) ||
      issue.description.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter ? issue.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  return (
    <DashboardLayout
      title={`Welcome back, ${user?.full_name?.split(' ')[0] || 'User'}`}
      subtitle="Track your reported issues, communicate with staff, and monitor resolution progress."
      actionButton={
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-brand-900/30 transition-all"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Report Issue</span>
        </button>
      }
    >
      {loading ? (
        <LoadingSpinner text="Fetching your tickets and resolution telemetry..." />
      ) : (
        <div className="space-y-8">
          {/* Top KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-panel p-5 rounded-2xl border border-dark-border">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Total Reported</span>
                <Layers className="w-4 h-4 text-brand-400" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-white">{stats?.my_total_issues || 0}</div>
              <p className="text-[11px] text-slate-500 mt-1">Lifetime tickets submitted</p>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-dark-border">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">In Progress</span>
                <Clock className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-amber-400">
                {stats?.in_progress_issues || 0}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Under active investigation</p>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-dark-border">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Resolved</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-400">
                {stats?.resolved_issues || 0}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Successfully closed</p>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-dark-border">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Pending Triage</span>
                <AlertCircle className="w-4 h-4 text-sky-400" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-sky-400">
                {stats?.pending_issues || 0}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Submitted & under review</p>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by ticket #, title, or keywords..."
                className="w-full bg-dark-surface border border-dark-border focus:border-brand-500 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none transition-all"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
              <button
                onClick={() => setStatusFilter('')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 ${
                  statusFilter === ''
                    ? 'bg-brand-600 text-white'
                    : 'bg-dark-surface border border-dark-border text-slate-400 hover:text-white'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setStatusFilter('submitted')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 ${
                  statusFilter === 'submitted'
                    ? 'bg-blue-600 text-white'
                    : 'bg-dark-surface border border-dark-border text-slate-400 hover:text-white'
                }`}
              >
                Submitted
              </button>
              <button
                onClick={() => setStatusFilter('in_progress')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 ${
                  statusFilter === 'in_progress'
                    ? 'bg-amber-600 text-white'
                    : 'bg-dark-surface border border-dark-border text-slate-400 hover:text-white'
                }`}
              >
                In Progress
              </button>
              <button
                onClick={() => setStatusFilter('resolved')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 ${
                  statusFilter === 'resolved'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-dark-surface border border-dark-border text-slate-400 hover:text-white'
                }`}
              >
                Resolved
              </button>
            </div>
          </div>

          {/* Issues List / Cards */}
          {filteredIssues.length === 0 ? (
            <div className="glass-panel p-12 rounded-2xl text-center border border-dark-border">
              <div className="w-12 h-12 rounded-2xl bg-dark-card border border-dark-border flex items-center justify-center mx-auto mb-3 text-slate-400">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white mb-1">No issues found</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto mb-5">
                {search || statusFilter
                  ? 'No tickets match your active search filters.'
                  : "You haven't reported any issues yet. Click below to submit your first ticket."}
              </p>
              <button
                onClick={() => setModalOpen(true)}
                className="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold rounded-xl shadow-md transition-all"
              >
                Report New Issue
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredIssues.map((issue) => (
                <Link
                  key={issue.id}
                  to={`/dashboard/issues/${issue.id}`}
                  className="block glass-panel glass-panel-hover p-4 sm:p-5 rounded-2xl border border-dark-border transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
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
                      {new Date(issue.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white mb-1.5 group-hover:text-brand-300 transition-colors flex items-center justify-between">
                    <span>{issue.title}</span>
                    <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-brand-400 transition-colors shrink-0" />
                  </h3>

                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-3">
                    {issue.description}
                  </p>

                  <div className="flex items-center justify-between pt-2.5 border-t border-dark-border/60 text-xs text-slate-400">
                    <div className="flex items-center gap-4">
                      {issue.location && (
                        <span className="flex items-center gap-1 text-slate-400">
                          <MapPin className="w-3 h-3 text-slate-500" />
                          {issue.location}
                        </span>
                      )}
                      {issue.assigned_staff ? (
                        <span className="flex items-center gap-1.5 text-sky-400">
                          <User className="w-3 h-3" />
                          Assigned to: <strong className="font-semibold text-slate-200">{issue.assigned_staff.full_name}</strong>
                        </span>
                      ) : (
                        <span className="text-slate-500 italic">Pending staff assignment</span>
                      )}
                    </div>

                    {issue.ai_confidence && (
                      <span className="hidden sm:flex items-center gap-1 text-[11px] text-brand-400">
                        <Sparkles className="w-3 h-3" />
                        AI Verified ({Math.round(issue.ai_confidence * 100)}%)
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Report Modal */}
      <CreateIssueModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={() => {
          setModalOpen(false);
          fetchDashboardData();
        }}
      />
    </DashboardLayout>
  );
};

export default UserDashboard;
