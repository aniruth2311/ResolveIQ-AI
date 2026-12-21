import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Sparkles,
  Upload,
  AlertTriangle,
  CheckCircle,
  FileText,
  MapPin,
  Folder,
  Layers,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import PriorityBadge from '../../components/common/PriorityBadge';

const CreateIssueModal = ({ isOpen, onClose, onSuccess }) => {
  const toast = useToast();

  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category_id: '',
    location: '',
    priority: 'medium',
  });
  const [file, setFile] = useState(null);
  const [analyzingAI, setAnalyzingAI] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [duplicateCheck, setDuplicateCheck] = useState(null);
  const [checkingDuplicates, setCheckingDuplicates] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      api.get('/categories')
        .then((res) => setCategories(res.data))
        .catch((err) => console.error(err));
    }
  }, [isOpen]);

  const handleAIAnalyze = async () => {
    if (!formData.title.trim() || !formData.description.trim()) {
      toast.warning('Please enter a title and description first for AI analysis.');
      return;
    }

    setAnalyzingAI(true);
    setAiSuggestions(null);

    try {
      const res = await api.post('/ai/classify', {
        title: formData.title,
        description: formData.description,
      });

      setAiSuggestions(res.data);

      // Auto-select category if matched
      if (res.data.suggested_category) {
        const matched = categories.find(
          (c) => c.name.toLowerCase() === res.data.suggested_category.toLowerCase()
        );
        if (matched) {
          setFormData((prev) => ({
            ...prev,
            category_id: matched.id,
            priority: res.data.suggested_priority || prev.priority,
          }));
        }
      }

      toast.success('AI classification & priority analysis complete!');
    } catch (err) {
      toast.error('AI analysis encountered an error. You can still select manually.');
    } finally {
      setAnalyzingAI(false);
    }
  };

  const handleDuplicateCheck = async () => {
    if (!formData.title.trim() || formData.title.length < 5) return;

    setCheckingDuplicates(true);
    try {
      const res = await api.post('/ai/duplicates', {
        title: formData.title,
        description: formData.description || formData.title,
      });
      setDuplicateCheck(res.data);
    } catch (err) {
      console.warn(err);
    } finally {
      setCheckingDuplicates(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.description.trim()) {
      toast.error('Please provide an issue title and description.');
      return;
    }

    setSubmitting(true);

    try {
      // 1. Create Issue
      const issuePayload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        location: formData.location.trim() || null,
        priority: formData.priority,
        category_id: formData.category_id ? parseInt(formData.category_id, 10) : null,
      };

      const res = await api.post('/issues', issuePayload);
      const createdIssue = res.data;

      // 2. Upload Attachment if present
      if (file) {
        const uploadData = new FormData();
        uploadData.append('file', file);
        try {
          await api.post(`/attachments/${createdIssue.id}/upload`, uploadData, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
        } catch (uploadErr) {
          toast.warning('Issue created, but file attachment failed to upload.');
        }
      }

      toast.success(`Ticket #${createdIssue.tracking_number} submitted successfully!`);
      // Reset form
      setFormData({
        title: '',
        description: '',
        category_id: '',
        location: '',
        priority: 'medium',
      });
      setFile(null);
      setAiSuggestions(null);
      setDuplicateCheck(null);

      if (onSuccess) onSuccess(createdIssue);
    } catch (err) {
      const msg = err.response?.data?.detail || 'Failed to submit issue. Please check inputs.';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-dark-surface border border-dark-border rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-8"
        >
          {/* Header */}
          <div className="p-5 bg-dark-card border-b border-dark-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center text-white shadow-md">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Report New Issue</h2>
                <p className="text-xs text-slate-400">
                  AI-assisted category classification and duplicate checking
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* Title */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Issue Title <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                onBlur={handleDuplicateCheck}
                placeholder="e.g., 3rd Floor Router Loss of Connectivity / VPN Authentication Failure"
                className="w-full bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none transition-all"
              />
            </div>

            {/* AI Duplicate Detection Warning Banner */}
            {duplicateCheck && duplicateCheck.is_potential_duplicate && duplicateCheck.matches.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-amber-950/40 border border-amber-800/40 rounded-xl p-3.5 text-xs text-amber-200"
              >
                <div className="flex items-center gap-2 font-bold mb-1 text-amber-300">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  Potential Duplicate Issue Detected!
                </div>
                <p className="mb-2 text-slate-300">
                  A similar problem is already being tracked by our support team:
                </p>
                <div className="space-y-1.5">
                  {duplicateCheck.matches.map((m) => (
                    <div
                      key={m.id}
                      className="p-2 rounded-lg bg-black/40 border border-amber-800/30 flex items-center justify-between"
                    >
                      <div>
                        <span className="font-semibold text-white">[{m.tracking_number}]</span> {m.title}
                      </div>
                      <span className="text-[10px] text-amber-400 font-mono">
                        {Math.round(m.similarity_score * 100)}% match
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Description */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Detailed Description <span className="text-rose-400">*</span>
                </label>
                <button
                  type="button"
                  onClick={handleAIAnalyze}
                  disabled={analyzingAI || !formData.title}
                  className="flex items-center gap-1.5 text-xs text-brand-400 hover:text-brand-300 disabled:opacity-40 font-medium transition-colors"
                >
                  {analyzingAI ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Analyzing with AI...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      Auto-Triage with AI
                    </>
                  )}
                </button>
              </div>
              <textarea
                required
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe what occurred, any error messages displayed, and steps to reproduce..."
                className="w-full bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl p-4 text-sm text-white placeholder-slate-500 focus:outline-none transition-all resize-none"
              />
            </div>

            {/* AI Insights Card if generated */}
            {aiSuggestions && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-brand-950/40 border border-brand-800/40 rounded-xl p-3.5 text-xs text-slate-300 space-y-2"
              >
                <div className="flex items-center gap-2 text-brand-300 font-bold">
                  <Sparkles className="w-4 h-4 text-brand-400" />
                  AI Triage Prediction
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block">Suggested Category:</span>
                    <span className="font-semibold text-white">{aiSuggestions.suggested_category}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Suggested Priority:</span>
                    <span className="font-semibold capitalize text-amber-400">
                      {aiSuggestions.suggested_priority}
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 italic">"{aiSuggestions.reasoning}"</p>
              </motion.div>
            )}

            {/* Category & Priority Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Category
                </label>
                <select
                  value={formData.category_id}
                  onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                  className="w-full bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none transition-all"
                >
                  <option value="">Select Category (or let AI suggest)</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Priority
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  className="w-full bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none transition-all capitalize"
                >
                  <option value="low">Low (Minor enhancement / cosmetic)</option>
                  <option value="medium">Medium (Standard operation)</option>
                  <option value="high">High (Major blockage / critical task)</option>
                  <option value="critical">Critical (Full outage / safety / security)</option>
                </select>
              </div>
            </div>

            {/* Location & Attachment */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Physical / Virtual Location
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g., Office 402, Server Rack 3, Remote"
                    className="w-full bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Supporting Attachment (Max 10MB)
                </label>
                <div className="relative">
                  <input
                    type="file"
                    id="file-upload"
                    onChange={(e) => setFile(e.target.files[0] || null)}
                    className="hidden"
                    accept=".png,.jpg,.jpeg,.gif,.webp,.pdf,.txt,.log,.doc,.docx"
                  />
                  <label
                    htmlFor="file-upload"
                    className="flex items-center gap-2 w-full bg-dark-card border border-dashed border-dark-border hover:border-brand-500 rounded-xl px-4 py-2.5 text-sm text-slate-300 cursor-pointer transition-all truncate"
                  >
                    <Upload className="w-4 h-4 text-brand-400 shrink-0" />
                    <span className="truncate">{file ? file.name : 'Attach screenshot or logs...'}</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-dark-border">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 rounded-xl shadow-lg shadow-brand-900/40 disabled:opacity-50 transition-all"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <span>Submit Issue</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default CreateIssueModal;
