import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Clock,
  Sparkles,
  Paperclip,
  Send,
  User,
  Shield,
  Download,
  CheckCircle2,
  AlertCircle,
  FileText,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import PriorityBadge from '../../components/common/PriorityBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const STEPS = [
  { key: 'submitted', label: 'Submitted' },
  { key: 'under_review', label: 'Under Review' },
  { key: 'assigned', label: 'Assigned' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'resolved', label: 'Resolved' },
];

const IssueDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();

  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  const fetchIssue = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/issues/${id}`);
      setIssue(res.data);
    } catch (err) {
      toast.error('Could not load ticket details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssue();
  }, [id]);

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setSubmittingComment(true);
    try {
      const res = await api.post(`/comments/${id}`, {
        comment_text: commentText.trim(),
        is_internal: false,
      });
      setIssue((prev) => ({
        ...prev,
        comments: [...prev.comments, res.data],
      }));
      setCommentText('');
      toast.success('Response posted.');
    } catch (err) {
      toast.error('Failed to post comment.');
    } finally {
      setSubmittingComment(false);
    }
  };

  const getStepIndex = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'rejected') return -1;
    const idx = STEPS.findIndex((st) => st.key === s);
    return idx !== -1 ? idx : 0;
  };

  if (loading) {
    return (
      <DashboardLayout>
        <LoadingSpinner text="Loading ticket tracker & investigation telemetry..." />
      </DashboardLayout>
    );
  }

  if (!issue) {
    return (
      <DashboardLayout>
        <div className="glass-panel p-12 rounded-2xl text-center border border-dark-border">
          <AlertCircle className="w-10 h-10 text-rose-400 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-white mb-2">Ticket Not Found</h2>
          <Link to="/dashboard" className="text-brand-400 hover:underline text-sm">
            Back to Dashboard
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const currentStepIdx = getStepIndex(issue.status);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard"
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white font-medium bg-dark-card border border-dark-border px-3 py-1.5 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Dashboard
          </Link>
          <span className="font-mono text-xs font-bold text-brand-400 bg-brand-950/60 border border-brand-800/40 px-2.5 py-1 rounded-lg">
            {issue.tracking_number}
          </span>
        </div>

        {/* Lifecycle Tracker Progress Bar */}
        <div className="glass-panel p-6 rounded-2xl border border-dark-border">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-6">
            Resolution Lifecycle Progress
          </h3>

          {issue.status === 'rejected' ? (
            <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800/40 text-rose-300 text-sm flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-rose-400" />
              <span>This issue has been marked as <strong>Rejected</strong>. Reason or notes may be documented below.</span>
            </div>
          ) : (
            <div className="relative">
              {/* Connector line */}
              <div className="absolute top-4 left-6 right-6 h-0.5 bg-slate-800 -z-0" />
              <div
                className="absolute top-4 left-6 h-0.5 bg-gradient-to-r from-brand-500 to-emerald-500 -z-0 transition-all duration-500"
                style={{
                  width: `${(currentStepIdx / (STEPS.length - 1)) * 90}%`,
                }}
              />

              <div className="grid grid-cols-5 gap-2 relative z-10">
                {STEPS.map((step, idx) => {
                  const isDone = idx <= currentStepIdx;
                  const isCurrent = idx === currentStepIdx;
                  return (
                    <div key={step.key} className="flex flex-col items-center text-center">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                          isDone
                            ? 'bg-brand-600 text-white shadow-lg shadow-brand-900/50'
                            : 'bg-dark-card border border-dark-border text-slate-500'
                        } ${isCurrent ? 'ring-4 ring-brand-500/30' : ''}`}
                      >
                        {isDone ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                      </div>
                      <span
                        className={`text-xs mt-2 font-medium ${
                          isCurrent ? 'text-brand-300 font-bold' : isDone ? 'text-slate-200' : 'text-slate-500'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Ticket Header & Metadata */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content (2 Columns) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Problem Card */}
            <div className="glass-panel p-6 rounded-2xl border border-dark-border space-y-4">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="space-y-1">
                  <h1 className="text-xl sm:text-2xl font-bold text-white leading-tight">
                    {issue.title}
                  </h1>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      Reported {new Date(issue.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    {issue.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {issue.location}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <StatusBadge status={issue.status} />
                  <PriorityBadge priority={issue.priority} />
                </div>
              </div>

              <div className="pt-4 border-t border-dark-border/60">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Description
                </h4>
                <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
                  {issue.description}
                </p>
              </div>

              {/* Resolution Notes if Resolved */}
              {issue.resolution_notes && (
                <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-800/40 text-emerald-200">
                  <h4 className="text-xs font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5 text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    Resolution Summary
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {issue.resolution_notes}
                  </p>
                  {issue.resolved_at && (
                    <span className="text-[10px] text-emerald-400/80 block mt-2">
                      Resolved on: {new Date(issue.resolved_at).toLocaleString()}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Attachments Section */}
            {issue.attachments && issue.attachments.length > 0 && (
              <div className="glass-panel p-6 rounded-2xl border border-dark-border">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Paperclip className="w-4 h-4 text-brand-400" />
                  Attached Files ({issue.attachments.length})
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {issue.attachments.map((att) => (
                    <div
                      key={att.id}
                      className="p-3 rounded-xl bg-dark-card border border-dark-border flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5 truncate mr-2">
                        <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="text-xs text-white truncate font-medium">{att.file_name}</span>
                      </div>
                      <a
                        href={`/api/attachments/${att.id}/download`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Comments Thread */}
            <div className="glass-panel p-6 rounded-2xl border border-dark-border space-y-4">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <span>Discussion & Updates</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
                  {issue.comments ? issue.comments.length : 0}
                </span>
              </h4>

              <div className="space-y-3 max-h-96 overflow-y-auto">
                {issue.comments && issue.comments.length > 0 ? (
                  issue.comments.map((comm) => (
                    <div
                      key={comm.id}
                      className={`p-4 rounded-xl border text-xs leading-relaxed ${
                        comm.author?.role === 'staff' || comm.author?.role === 'admin'
                          ? 'bg-brand-950/30 border-brand-800/40'
                          : 'bg-dark-card border-dark-border'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">
                            {comm.author?.full_name || 'User'}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase ${
                              comm.author?.role === 'admin'
                                ? 'bg-rose-500/20 text-rose-300'
                                : comm.author?.role === 'staff'
                                ? 'bg-sky-500/20 text-sky-300'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {comm.author?.role || 'user'}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-500">
                          {new Date(comm.created_at).toLocaleString([], {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="text-slate-300 whitespace-pre-wrap">{comm.comment_text}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 py-4 text-center">
                    No comments yet. Post below to communicate with assigned staff.
                  </p>
                )}
              </div>

              {/* Add Comment Input */}
              <form onSubmit={handlePostComment} className="pt-3 border-t border-dark-border/60 flex gap-2">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Type a response or inquiry to support staff..."
                  className="flex-1 bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition-all"
                />
                <button
                  type="submit"
                  disabled={submittingComment || !commentText.trim()}
                  className="px-4 py-2.5 bg-brand-600 hover:bg-brand-500 disabled:opacity-40 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Reply</span>
                </button>
              </form>
            </div>
          </div>

          {/* Right Sidebar Metadata Card */}
          <div className="space-y-6">
            {/* Assigned Staff Card */}
            <div className="glass-panel p-5 rounded-2xl border border-dark-border space-y-3">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Assigned Specialist
              </h4>
              {issue.assigned_staff ? (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-dark-card border border-dark-border">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-600 to-indigo-600 flex items-center justify-center font-bold text-white text-sm">
                    {issue.assigned_staff.full_name[0]}
                  </div>
                  <div className="truncate">
                    <p className="text-sm font-bold text-white truncate">{issue.assigned_staff.full_name}</p>
                    <p className="text-xs text-slate-400 truncate">{issue.assigned_staff.email}</p>
                    <span className="text-[10px] text-sky-400 font-medium">Assigned Technical Staff</span>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-dark-card/50 border border-dark-border text-xs text-slate-400 text-center">
                  Waiting for triage assignment by an administrator.
                </div>
              )}
            </div>

            {/* AI Triage Details */}
            <div className="glass-panel p-5 rounded-2xl border border-dark-border space-y-3">
              <div className="flex items-center gap-2 text-brand-400 font-bold text-xs uppercase tracking-wider">
                <Sparkles className="w-4 h-4" />
                AI Triage Telemetry
              </div>
              <div className="space-y-2.5 text-xs">
                <div>
                  <span className="text-slate-400 block text-[11px]">Predicted Category:</span>
                  <span className="font-semibold text-white">
                    {issue.ai_predicted_category || issue.category?.name || 'General'}
                  </span>
                </div>
                {issue.ai_confidence && (
                  <div>
                    <span className="text-slate-400 block text-[11px]">Model Confidence:</span>
                    <span className="font-semibold text-brand-300">
                      {Math.round(issue.ai_confidence * 100)}%
                    </span>
                  </div>
                )}
                {issue.ai_priority_explanation && (
                  <div className="pt-2 border-t border-dark-border/60">
                    <span className="text-slate-400 block text-[11px] mb-1">Priority Justification:</span>
                    <p className="text-slate-300 italic text-[11px] leading-relaxed">
                      "{issue.ai_priority_explanation}"
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default IssueDetail;
