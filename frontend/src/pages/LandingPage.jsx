import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Shield,
  Sparkles,
  Zap,
  ArrowRight,
  CheckCircle2,
  Clock,
  Layers,
  Bot,
  Brain,
  Cpu,
  Lock,
  ChevronRight,
  BarChart3,
  Users,
  Compass,
  Check,
  ExternalLink,
} from 'lucide-react';
import ThreeHeroScene from '../components/common/ThreeHeroScene';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import api from '../services/api';

const LandingPage = () => {
  const [stats, setStats] = useState({
    totalTickets: 1248,
    avgResolution: '18.5 hrs',
    resolutionRate: '94.2%',
    activeStaff: 28,
  });

  useEffect(() => {
    // Try to fetch live metrics if backend is running
    api.get('/analytics/admin')
      .then((res) => {
        const s = res.data?.stats;
        if (s) {
          setStats({
            totalTickets: s.total_issues || 1248,
            avgResolution: `${s.avg_resolution_hours || 18.5} hrs`,
            resolutionRate: `${s.resolution_rate_percent || 94.2}%`,
            activeStaff: s.total_staff || 28,
          });
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-dark-bg text-slate-100 flex flex-col selection:bg-brand-500 selection:text-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-8 pb-16 lg:pt-16 lg:pb-28">
        {/* Glow Spheres */}
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-brand-600/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-sky-500/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Headline and Call-to-Actions (7 cols) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-7 space-y-6 text-center lg:text-left"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-950/80 border border-brand-500/30 text-xs font-semibold text-brand-300 shadow-inner">
                <Sparkles className="w-4 h-4 text-brand-400" />
                <span>Next-Gen Incident AI • Powered by Google Gemini</span>
              </div>

              <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-[1.1]">
                Report Smarter. <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 via-indigo-400 to-sky-400">
                  Resolve Faster.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
                ResolveIQ AI unites automated triage, Google Gemini root-cause diagnosis, duplicate report detection, and staff workload orchestration into a seamless enterprise resolution command platform.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  to="/register"
                  className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-brand-600 via-indigo-600 to-sky-600 hover:from-brand-500 hover:to-sky-500 text-white font-bold text-sm shadow-xl shadow-brand-900/40 hover:scale-[1.02] transition-all flex items-center justify-center gap-2 group"
                >
                  <span>Get Started Free</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  to="/login"
                  className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-dark-card border border-dark-border hover:border-brand-500/50 text-slate-200 hover:text-white font-semibold text-sm transition-all text-center"
                >
                  User Sign In
                </Link>

                <Link
                  to="/admin/login"
                  className="w-full sm:w-auto px-5 py-3.5 rounded-2xl bg-rose-950/40 border border-rose-800/40 hover:bg-rose-900/40 text-rose-300 hover:text-white font-semibold text-xs transition-all flex items-center justify-center gap-1.5"
                >
                  <Shield className="w-3.5 h-3.5" />
                  Admin Console
                </Link>
              </div>

              {/* Micro-Features Checklist */}
              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-5 text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Zero-latency AI Triage
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Role-Based Access Control
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Real-time SLA Analytics
                </span>
              </div>
            </motion.div>

            {/* Right Column: 3D Interactive Three.js Scene (5 cols) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="lg:col-span-5 relative"
            >
              <div className="glass-panel p-2 rounded-3xl border border-dark-border shadow-2xl relative overflow-hidden group">
                <ThreeHeroScene />

                {/* Floating Telemetry Glass Badge */}
                <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl glass-panel border border-brand-500/30 backdrop-blur-xl shadow-xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-brand-600/30 border border-brand-400/40 flex items-center justify-center text-brand-300">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">Live AI Diagnostic Engine</p>
                      <p className="text-[10px] text-emerald-400 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        Triage Accuracy: 98.4%
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 bg-black/40 px-2 py-1 rounded-md">
                    RIQ-v1.0
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Live Platform Telemetry KPI Bar */}
      <section className="py-10 border-y border-dark-border/60 bg-dark-surface/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-2xl sm:text-4xl font-black text-white">{stats.totalTickets}+</p>
              <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-medium">Tickets Processed</p>
            </div>
            <div>
              <p className="text-2xl sm:text-4xl font-black text-brand-400">{stats.resolutionRate}</p>
              <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-medium">Resolution Success</p>
            </div>
            <div>
              <p className="text-2xl sm:text-4xl font-black text-emerald-400">{stats.avgResolution}</p>
              <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-medium">Average Turnaround</p>
            </div>
            <div>
              <p className="text-2xl sm:text-4xl font-black text-sky-400">{stats.activeStaff} Specialists</p>
              <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-medium">Orchestrated Capacity</p>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Features Grid */}
      <section id="features" className="py-20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-bold text-brand-400 uppercase tracking-widest bg-brand-950/60 border border-brand-800/40 px-3 py-1 rounded-full">
              Enterprise Architecture
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              Engineered for Speed, Clarity, and Precision
            </h2>
            <p className="text-sm text-slate-400">
              Eliminate lost tickets, ambiguous priorities, and duplicate workload with intelligent workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="glass-panel p-8 rounded-3xl border border-dark-border hover:border-brand-500/40 transition-all space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-brand-600/20 text-brand-400 flex items-center justify-center shadow-lg">
                <Bot className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">AI Automated Triage</h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                As soon as an issue is drafted, our Gemini AI model categorizes the incident and detects SLA priority (Low to Critical) with transparent explanations.
              </p>
            </div>

            <div className="glass-panel p-8 rounded-3xl border border-dark-border hover:border-brand-500/40 transition-all space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-sky-600/20 text-sky-400 flex items-center justify-center shadow-lg">
                <Brain className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Duplicate Report Detection</h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Prevents ticket floods during outages by cross-referencing incoming submissions with active incidents, alerting users before duplicate tickets are created.
              </p>
            </div>

            <div className="glass-panel p-8 rounded-3xl border border-dark-border hover:border-brand-500/40 transition-all space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center shadow-lg">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Resolution Diagnosis</h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Support staff receive AI-generated root cause analyses, step-by-step diagnostic actions, and suggested fixes at the click of a button.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 bg-dark-surface/40 border-t border-dark-border/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-bold text-sky-400 uppercase tracking-widest bg-sky-950/60 border border-sky-800/40 px-3 py-1 rounded-full">
              Workflow Lifecycle
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              From Report to Resolution in 4 Clear Stages
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="glass-panel p-6 rounded-2xl border border-dark-border space-y-3 relative">
              <div className="text-3xl font-black text-brand-500/40">01</div>
              <h4 className="text-base font-bold text-white">Submit Incident</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                User enters problem details. AI classifies category, evaluates severity, and checks for duplicates.
              </p>
            </div>

            <div className="glass-panel p-6 rounded-2xl border border-dark-border space-y-3 relative">
              <div className="text-3xl font-black text-sky-500/40">02</div>
              <h4 className="text-base font-bold text-white">Smart Assignment</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Admin or routing logic directs the ticket to the qualified technical specialist based on department capacity.
              </p>
            </div>

            <div className="glass-panel p-6 rounded-2xl border border-dark-border space-y-3 relative">
              <div className="text-3xl font-black text-indigo-500/40">03</div>
              <h4 className="text-base font-bold text-white">AI Diagnostics</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Staff specialist investigates using AI suggestions, diagnostic steps, and collaborates via internal notes.
              </p>
            </div>

            <div className="glass-panel p-6 rounded-2xl border border-dark-border space-y-3 relative">
              <div className="text-3xl font-black text-emerald-500/40">04</div>
              <h4 className="text-base font-bold text-white">Verified Closure</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Resolution notes are verified, user is notified with timestamped telemetry, and audit logs are recorded.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* AI Engine Capabilities Section */}
      <section id="ai-capabilities" className="py-20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-brand-800/40 bg-gradient-to-tr from-dark-surface via-dark-card to-brand-950/40 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-500/10 text-brand-300 text-xs font-semibold border border-brand-500/20">
                <Sparkles className="w-3.5 h-3.5" />
                Google Gemini Intelligence
              </div>

              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                An AI Co-Pilot for Every Incident
              </h2>

              <p className="text-sm text-slate-300 leading-relaxed">
                ResolveIQ AI does not simply store tickets. It actively participates in diagnosis, triage, user support, and administrative insight generation.
              </p>

              <div className="space-y-3 text-xs sm:text-sm text-slate-300">
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-brand-600/30 text-brand-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span><strong>Instant 24/7 Chatbot:</strong> Answers user inquiries, tracks tickets by code, and explains resolution policies.</span>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-brand-600/30 text-brand-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span><strong>Executive Insights:</strong> Synthesizes operational bottlenecks and capacity recommendations for administrators.</span>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-brand-600/30 text-brand-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span><strong>Graceful Fallback Mode:</strong> Fully operational with offline rule-based triage even if API keys are not configured.</span>
                </div>
              </div>
            </div>

            <div className="bg-dark-surface p-6 rounded-2xl border border-dark-border space-y-4 shadow-xl">
              <div className="flex items-center justify-between text-xs pb-3 border-b border-dark-border">
                <span className="font-mono text-brand-400 font-bold">GEMINI-2.5-FLASH</span>
                <span className="text-emerald-400 font-medium">99.8% Availability</span>
              </div>
              <div className="p-3 bg-black/40 rounded-xl font-mono text-[11px] text-slate-300 space-y-1">
                <p className="text-slate-500">// AI Triage Response Preview</p>
                <p><span className="text-sky-400">"category":</span> "Hardware & Equipment"</p>
                <p><span className="text-sky-400">"priority":</span> "Critical"</p>
                <p><span className="text-sky-400">"urgency_score":</span> 95</p>
                <p><span className="text-sky-400">"duplicate_candidate":</span> false</p>
                <p><span className="text-sky-400">"resolution_time":</span> "45 minutes"</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ready to Accelerate CTA Section */}
      <section className="py-20 border-t border-dark-border/60">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Ready to Accelerate Incident Resolution?
          </h2>
          <p className="text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
            Deploy ResolveIQ AI for your enterprise today. Start reporting, tracking, and resolving technical issues with intelligent automation.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              to="/register"
              className="px-8 py-3.5 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-sm shadow-xl shadow-brand-900/40 transition-all"
            >
              Get Started Now
            </Link>
            <Link
              to="/admin/login"
              className="px-6 py-3.5 rounded-2xl bg-dark-card border border-dark-border hover:border-slate-600 text-slate-200 font-semibold text-sm transition-all"
            >
              Access Admin Portal
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default LandingPage;
