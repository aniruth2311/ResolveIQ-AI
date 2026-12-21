import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Filter,
  UserCheck,
  Calendar,
  Eye,
  AlertCircle,
  Sparkles,
  User,
  ArrowUpRight,
  X,
  Check,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import PriorityBadge from '../../components/common/PriorityBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const AdminIssues = () => {
  const toast = useToast();
  const [issues, setIssues] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  // Assignment Modal
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [assignNotes, setAssignNotes] = useState('');
  const [assigning, setAssigning] = useState(false);

  const fetchIssues = async () => {
    try {
      setLoading(true);
      const [issuesRes, staffRes, catRes] = await Promise.all([
        api.get('/issues?scope=all'),
        api.get('/staff'),
        api.get('/categories'),
      ]);
      setIssues(issuesRes.data);
      setStaffList(staffRes.data);
      setCategories(catRes.data);
    } catch (err) {
      toast.error('Failed to load issue inventory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, []);

  const handleAssignStaff = async (e) => {
    e.preventDefault();
    if (!selectedStaffId) {
      toast.warning('Please select a staff member.');
      return;
    }

    setAssigning(true);
    try {
      const res = await api.post(`/issues/${selectedIssue.id}/assign`, {
        staff_id: parseInt(selectedStaffId, 10),
        notes: assignNotes.trim() || undefined,
      });

      setIssues((prev) =>
        prev.map((i) => (i.id === selectedIssue.id ? res.data : i))
      );
      toast.success(`Ticket #${selectedIssue.tracking_number} assigned successfully!`);
      setSelectedIssue(null);
      setSelectedStaffId('');
      setAssignNotes('');
    } catch (err) {
      toast.error('Failed to assign ticket.');
    } finally {
      setAssigning(false);
    }
  };

  const handleQuickStatusChange = async (issueId, newStatus) => {
    try {
      const res = await api.put(`/issues/${issueId}/status`, {
        status: newStatus,
      });
      setIssues((prev) => prev.map((i) => (i.id === issueId ? res.data : i)));
      toast.success('Status updated.');
    } catch (err) {
      toast.error('Failed to update status.');
    }
  };

  const handleQuickPriorityChange = async (issueId, newPriority) => {
    try {
      const res = await api.put(`/issues/${issueId}`, {
        priority: newPriority,
      });
      setIssues((prev) => prev.map((i) => (i.id === issueId ? res.data : i)));
      toast.success('Priority updated.');
    } catch (err) {
      toast.error('Failed to update priority.');
    }
  };

  const filteredIssues = issues.filter((i) => {
    const matchesSearch =
      i.title.toLowerCase().includes(search.toLowerCase()) ||
      i.tracking_number.toLowerCase().includes(search.toLowerCase()) ||
      (i.reporter?.email && i.reporter.email.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus = statusFilter ? i.status === statusFilter : true;
    const matchesPriority = priorityFilter ? i.priority === priorityFilter : true;
    const matchesCategory = categoryFilter ? i.category_id === parseInt(categoryFilter, 10) : true;

    return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
  });

  return (
    <DashboardLayout
      title="Issue Resolution Console"
      subtitle="Search, triage, update status, and assign support personnel to reported platform incidents."
    >
      <div className="space-y-6">
        {/* Filter Controls Bar */}
        <div className="glass-panel p-4 rounded-2xl border border-dark-border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by ticket #, title, or reporter email..."
              className="w-full bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none transition-all"
            />
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none transition-all"
            >
              <option value="">All Statuses</option>
              <option value="submitted">Submitted</option>
              <option value="under_review">Under Review</option>
              <option value="assigned">Assigned</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="rejected">Rejected</option>
              <option value="reopened">Reopened</option>
            </select>
          </div>

          <div>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none transition-all"
            >
              <option value="">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none transition-all"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Master Issues Table */}
        {loading ? (
          <LoadingSpinner text="Retrieving ticket database inventory..." />
        ) : filteredIssues.length === 0 ? (
          <div className="glass-panel p-12 rounded-2xl text-center border border-dark-border">
            <AlertCircle className="w-8 h-8 text-slate-500 mx-auto mb-2" />
            <h3 className="text-base font-bold text-white mb-1">No matching tickets</h3>
            <p className="text-xs text-slate-400">Try adjusting your search criteria or filters.</p>
          </div>
        ) : (
          <div className="glass-panel rounded-2xl border border-dark-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-dark-card border-b border-dark-border text-slate-400 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Ticket</th>
                    <th className="py-3 px-4">Problem Summary</th>
                    <th className="py-3 px-4">Priority</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Reporter</th>
                    <th className="py-3 px-4">Assigned Specialist</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-border/60">
                  {filteredIssues.map((issue) => (
                    <tr key={issue.id} className="hover:bg-dark-card/50 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-brand-400 whitespace-nowrap">
                        {issue.tracking_number}
                      </td>

                      <td className="py-3.5 px-4 max-w-xs">
                        <p className="font-bold text-white truncate">{issue.title}</p>
                        <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                          <span>{issue.category?.name || 'General'}</span>
                          {issue.location && <span>• {issue.location}</span>}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <select
                          value={issue.priority}
                          onChange={(e) => handleQuickPriorityChange(issue.id, e.target.value)}
                          className="bg-dark-surface border border-dark-border rounded-lg px-2 py-1 text-xs text-white focus:outline-none capitalize font-medium"
                        >
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                          <option value="critical">Critical</option>
                        </select>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <select
                          value={issue.status}
                          onChange={(e) => handleQuickStatusChange(issue.id, e.target.value)}
                          className="bg-dark-surface border border-dark-border rounded-lg px-2 py-1 text-xs text-white focus:outline-none font-medium capitalize"
                        >
                          <option value="submitted">Submitted</option>
                          <option value="under_review">Under Review</option>
                          <option value="assigned">Assigned</option>
                          <option value="in_progress">In Progress</option>
                          <option value="resolved">Resolved</option>
                          <option value="rejected">Rejected</option>
                          <option value="reopened">Reopened</option>
                        </select>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="font-medium text-white">{issue.reporter?.full_name || 'User'}</p>
                        <p className="text-[10px] text-slate-400">{issue.reporter?.email}</p>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {issue.assigned_staff ? (
                          <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-400" />
                            <span className="font-medium text-slate-200">{issue.assigned_staff.full_name}</span>
                          </div>
                        ) : (
                          <button
                            onClick={() => setSelectedIssue(issue)}
                            className="text-[11px] font-semibold text-brand-400 hover:text-brand-300 underline"
                          >
                            + Assign Staff
                          </button>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                        <button
                          onClick={() => setSelectedIssue(issue)}
                          title="Assign Staff"
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-brand-600/30 text-slate-300 hover:text-brand-300 transition-colors"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                        </button>
                        <Link
                          to={`/dashboard/issues/${issue.id}`}
                          title="View Details"
                          className="inline-block p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Staff Assignment Modal */}
        {selectedIssue && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="bg-dark-surface border border-dark-border rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
              <button
                onClick={() => setSelectedIssue(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2 mb-4 text-brand-400 font-bold text-sm">
                <UserCheck className="w-5 h-5" />
                Assign Support Specialist
              </div>

              <div className="p-3 bg-dark-card border border-dark-border rounded-xl mb-4 text-xs">
                <p className="font-bold text-white mb-0.5">[{selectedIssue.tracking_number}] {selectedIssue.title}</p>
                <p className="text-slate-400">Category: {selectedIssue.category?.name || 'General'}</p>
              </div>

              <form onSubmit={handleAssignStaff} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Select Staff Member
                  </label>
                  <select
                    required
                    value={selectedStaffId}
                    onChange={(e) => setSelectedStaffId(e.target.value)}
                    className="w-full bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  >
                    <option value="">-- Choose Staff Specialist --</option>
                    {staffList.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.full_name} ({st.department}) — {st.active_tickets} Active Tickets
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Assignment Instructions / Notes (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={assignNotes}
                    onChange={(e) => setAssignNotes(e.target.value)}
                    placeholder="Specific triage notes, target resolution timeframe, or priorities..."
                    className="w-full bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl p-3 text-xs text-white focus:outline-none resize-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-dark-border">
                  <button
                    type="button"
                    onClick={() => setSelectedIssue(null)}
                    className="px-4 py-2 bg-slate-800 text-slate-300 hover:text-white rounded-xl text-xs font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={assigning}
                    className="px-5 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-semibold shadow-md"
                  >
                    {assigning ? 'Assigning...' : 'Confirm Assignment'}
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

export default AdminIssues;
