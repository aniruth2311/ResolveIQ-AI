import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Send,
  Paperclip,
  Download,
  FileText,
  User,
  Shield,
  Calendar,
  MapPin,
  Lock,
  MessageSquare,
  Check,
  Loader2,
  Copy,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import PriorityBadge from '../../components/common/PriorityBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const StaffIssueWorkspace = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();

  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);

  // Status & Resolution Notes
  const [newStatus, setNewStatus] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // AI Resolution Suggestions
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);

  // Comments & Notes
  const [commentText, setCommentText] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);

  // File Upload
  const [uploadingFile, setUploadingFile] = useState(false);

  const fetchIssue = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/issues/${id}`);
      setIssue(res.data);
      setNewStatus(res.data.status);
      setResolutionNotes(res.data.resolution_notes || '');
    } catch (err) {
      toast.error('Failed to load issue workspace.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssue();
  }, [id]);

  const handleFetchAISuggestions = async () => {
    setLoadingAI(true);
    try {
      const res = await api.post('/ai/suggest-resolution', { issue_id: parseInt(id, 10) });
      setAiSuggestions(res.data);
      toast.success('AI Resolution analysis generated!');
    } catch (err) {
      toast.error('Failed to generate AI resolution suggestions.');
    } finally {
      setLoadingAI(false);
    }
  };

  const handleUpdateStatusAndResolution = async (e) => {
    e.preventDefault();
    setUpdatingStatus(true);
    try {
      const res = await api.put(`/issues/${id}/status`, {
        status: newStatus,
        resolution_notes: resolutionNotes.trim() || undefined,
      });
      setIssue(res.data);
      toast.success(`Status updated to ${newStatus.replace('_', ' ')}.`);
    } catch (err) {
      toast.error('Failed to update status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setSubmittingComment(true);
    try {
      const res = await api.post(`/comments/${id}`, {
        comment_text: commentText.trim(),
        is_internal: isInternalNote,
      });
      setIssue((prev) => ({
        ...prev,
        comments: [...prev.comments, res.data],
      }));
      setCommentText('');
      toast.success(isInternalNote ? 'Internal investigation note saved.' : 'Public reply sent to user.');
    } catch (err) {
      toast.error('Failed to post comment.');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingFile(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post(`/attachments/${id}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setIssue((prev) => ({
        ...prev,
        attachments: [...(prev.attachments || []), res.data],
      }));
      toast.success('Diagnostic file attached.');
    } catch (err) {
      toast.error('Failed to upload attachment.');
    } finally {
      setUploadingFile(false);
    }
  };

  const copyAIToResolutionNotes = () => {
    if (!aiSuggestions) return;
    const notes = `ROOT CAUSE: ${aiSuggestions.root_cause_analysis}\n\nRESOLUTION STEPS APPLIED:\n${aiSuggestions.suggested_resolution}\n\nPREVENTION:\n${aiSuggestions.preventive_measures}`;
    setResolutionNotes(notes);
    toast.info('Copied AI resolution into resolution notes!');
  };

  if (loading) {
    return (
      <DashboardLayout>
        <LoadingSpinner text="Initializing investigation environment & diagnostic tools..." />
      </DashboardLayout>
    );
  }

  if (!issue) {
    return (
      <DashboardLayout>
        <div className="glass-panel p-12 rounded-2xl text-center border border-dark-border">
          <AlertTriangle className="w-8 h-8 text-rose-400 mx-auto mb-2" />
          <h2 className="text-lg font-bold text-white mb-2">Ticket Not Found</h2>
          <Link to="/staff/dashboard" className="text-brand-400 hover:underline text-xs">
            Back to Queue
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              to="/staff/dashboard"
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white font-medium bg-dark-card border border-dark-border px-3 py-1.5 rounded-xl transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Staff Queue
            </Link>
            <span className="font-mono text-xs font-bold text-brand-400 bg-brand-950/60 border border-brand-800/40 px-2.5 py-1 rounded-lg">
              {issue.tracking_number}
            </span>
          </div>

          <button
            onClick={handleFetchAISuggestions}
            disabled={loadingAI}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-brand-900/40 transition-all"
          >
            {loadingAI ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-brand-200" />}
            <span>Ask AI for Resolution Suggestion</span>
          </button>
        </div>

        {/* AI Resolution Suggestion Card if available */}
        {aiSuggestions && (
          <div className="glass-panel p-6 rounded-2xl border border-brand-800/40 bg-gradient-to-r from-brand-950/40 via-dark-surface to-indigo-950/40 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-brand-300 font-bold text-sm">
                <Sparkles className="w-4 h-4 text-brand-400" />
                AI Incident Diagnosis & Resolution Protocol
              </div>
              <button
                onClick={copyAIToResolutionNotes}
                className="flex items-center gap-1.5 px-3 py-1 bg-brand-600/30 hover:bg-brand-600 text-brand-200 hover:text-white rounded-lg text-xs font-medium transition-all"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy into Resolution Notes</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-black/40 border border-brand-900/40 space-y-1">
                <span className="font-bold text-brand-300 block">Root Cause Analysis:</span>
                <p className="text-slate-300 leading-relaxed">{aiSuggestions.root_cause_analysis}</p>
                <span className="text-[10px] text-slate-500 block pt-1">
                  Est. Resolution Time: <strong className="text-white">{aiSuggestions.estimated_resolution_time}</strong>
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-black/40 border border-brand-900/40 space-y-1">
                <span className="font-bold text-emerald-300 block">Suggested Solution:</span>
                <p className="text-slate-300 leading-relaxed">{aiSuggestions.suggested_resolution}</p>
              </div>
            </div>

            {aiSuggestions.troubleshooting_steps?.length > 0 && (
              <div className="p-3.5 rounded-xl bg-black/40 border border-dark-border text-xs">
                <span className="font-bold text-slate-300 block mb-1.5">Actionable Diagnostic Steps:</span>
                <div className="space-y-1 text-slate-300">
                  {aiSuggestions.troubleshooting_steps.map((st, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="w-4 h-4 rounded-full bg-brand-600/30 text-brand-400 flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{st}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Problem Summary & Comments (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            {/* User Ticket Info */}
            <div className="glass-panel p-6 rounded-2xl border border-dark-border space-y-4">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <h1 className="text-xl font-bold text-white mb-1">{issue.title}</h1>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span>Category: <strong className="text-white">{issue.category?.name || 'General'}</strong></span>
                    {issue.location && <span>• Location: <strong className="text-white">{issue.location}</strong></span>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={issue.status} />
                  <PriorityBadge priority={issue.priority} />
                </div>
              </div>

              <div className="pt-3 border-t border-dark-border/60">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  User's Problem Statement
                </h4>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
                  {issue.description}
                </p>
              </div>

              {/* Attachments */}
              {issue.attachments && issue.attachments.length > 0 && (
                <div className="pt-3 border-t border-dark-border/60">
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    User Attachments ({issue.attachments.length})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {issue.attachments.map((att) => (
                      <a
                        key={att.id}
                        href={`/api/attachments/${att.id}/download`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-dark-card border border-dark-border hover:border-brand-500 text-xs text-slate-200 transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5 text-brand-400" />
                        <span className="truncate max-w-[140px]">{att.file_name}</span>
                        <Download className="w-3 h-3 text-slate-400" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Status Update & Resolution Submission */}
            <div className="glass-panel p-6 rounded-2xl border border-dark-border space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-400" />
                Update Ticket Status & Resolution
              </h3>

              <form onSubmit={handleUpdateStatusAndResolution} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                      New Status
                    </label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="w-full bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl px-4 py-2 text-xs text-white capitalize focus:outline-none"
                    >
                      <option value="under_review">Under Review</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="rejected">Rejected</option>
                      <option value="reopened">Reopened</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                      Attach Diagnostic Log/File
                    </label>
                    <label className="flex items-center gap-2 w-full bg-dark-card border border-dashed border-dark-border hover:border-brand-500 rounded-xl px-4 py-2 text-xs text-slate-300 cursor-pointer transition-all">
                      <Paperclip className="w-4 h-4 text-brand-400" />
                      <span>{uploadingFile ? 'Uploading...' : 'Upload staff attachment'}</span>
                      <input type="file" onChange={handleFileUpload} className="hidden" />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Resolution Summary Notes (Required if marking Resolved)
                  </label>
                  <textarea
                    rows={4}
                    value={resolutionNotes}
                    onChange={(e) => setResolutionNotes(e.target.value)}
                    placeholder="Document root cause, diagnostic steps taken, and patch/solution deployed..."
                    className="w-full bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl p-3.5 text-xs text-white placeholder-slate-500 focus:outline-none resize-none"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={updatingStatus}
                    className="flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white rounded-xl text-xs font-semibold shadow-md transition-all"
                  >
                    {updatingStatus && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Save Status & Resolution</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Comments & Internal Notes Thread */}
            <div className="glass-panel p-6 rounded-2xl border border-dark-border space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-brand-400" />
                  Communication & Investigation Notes
                </h4>
                <div className="flex items-center gap-2 text-xs">
                  <span className="flex items-center gap-1 text-slate-400">
                    <span className="w-2 h-2 rounded-full bg-slate-500" /> Public
                  </span>
                  <span className="flex items-center gap-1 text-amber-400">
                    <span className="w-2 h-2 rounded-full bg-amber-500" /> Internal Only
                  </span>
                </div>
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto">
                {issue.comments && issue.comments.length > 0 ? (
                  issue.comments.map((comm) => (
                    <div
                      key={comm.id}
                      className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
                        comm.is_internal
                          ? 'bg-amber-950/30 border-amber-800/40 text-amber-200'
                          : 'bg-dark-card border-dark-border text-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">{comm.author?.full_name || 'User'}</span>
                          {comm.is_internal ? (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold uppercase flex items-center gap-1">
                              <Lock className="w-2.5 h-2.5" /> Internal Staff Note
                            </span>
                          ) : (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-bold uppercase">
                              Public Reply
                            </span>
                          )}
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
                      <p className="whitespace-pre-wrap">{comm.comment_text}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 py-3 text-center">No notes or comments logged yet.</p>
                )}
              </div>

              {/* Add Comment Input */}
              <form onSubmit={handlePostComment} className="pt-3 border-t border-dark-border/60 space-y-2.5">
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="radio"
                      name="noteType"
                      checked={!isInternalNote}
                      onChange={() => setIsInternalNote(false)}
                      className="text-brand-600 focus:ring-0"
                    />
                    <span>Public Reply to User</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-amber-300 cursor-pointer font-medium">
                    <input
                      type="radio"
                      name="noteType"
                      checked={isInternalNote}
                      onChange={() => setIsInternalNote(true)}
                      className="text-amber-500 focus:ring-0"
                    />
                    <Lock className="w-3 h-3" />
                    <span>Internal Investigation Note (Staff Only)</span>
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder={
                      isInternalNote
                        ? 'Write private note for staff / admin team...'
                        : 'Write message to ticket reporter...'
                    }
                    className="flex-1 bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none transition-all"
                  />
                  <button
                    type="submit"
                    disabled={submittingComment || !commentText.trim()}
                    className="px-4 py-2.5 bg-brand-600 hover:bg-brand-500 disabled:opacity-40 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Post</span>
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right Column: User & Metadata */}
          <div className="space-y-6">
            {/* Reporter Card */}
            <div className="glass-panel p-5 rounded-2xl border border-dark-border space-y-3">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Reporter Details
              </h4>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-dark-card border border-dark-border">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center font-bold text-white text-sm">
                  {issue.reporter?.full_name ? issue.reporter.full_name[0] : 'U'}
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{issue.reporter?.full_name}</p>
                  <p className="text-xs text-slate-400">{issue.reporter?.email}</p>
                  {issue.reporter?.phone && (
                    <p className="text-[11px] text-slate-500">{issue.reporter.phone}</p>
                  )}
                </div>
              </div>
            </div>

            {/* SLA Urgency & Time info */}
            <div className="glass-panel p-5 rounded-2xl border border-dark-border space-y-3 text-xs">
              <h4 className="font-semibold text-slate-400 uppercase tracking-wider text-[11px]">
                Incident Telemetry
              </h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400">Created:</span>
                  <span className="text-white font-medium">{new Date(issue.created_at).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Target SLA:</span>
                  <span className="text-amber-400 font-bold">
                    {issue.priority === 'critical'
                      ? '4 Hours'
                      : issue.priority === 'high'
                      ? '12 Hours'
                      : '48 Hours'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Current Assignee:</span>
                  <span className="text-sky-400 font-bold">{user?.full_name}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StaffIssueWorkspace;
