import React from 'react';
import { Shield, Sparkles, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="w-full bg-dark-surface border-t border-dark-border py-12 px-4 sm:px-6 lg:px-8 mt-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        {/* Brand Info */}
        <div className="md:col-span-1">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center text-white">
              <Shield className="w-4 h-4" />
            </div>
            <span className="text-base font-bold text-white tracking-tight">
              ResolveIQ <span className="text-brand-400">AI</span>
            </span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            Next-generation issue reporting, automated triage, and intelligent incident resolution powered by Google Gemini AI.
          </p>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Operational SLA 99.9%</span>
          </div>
        </div>

        {/* Portals */}
        <div>
          <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3">Access Portals</h4>
          <ul className="space-y-2 text-xs text-slate-400">
            <li><Link to="/login" className="hover:text-white transition-colors">User Reporting Portal</Link></li>
            <li><Link to="/staff/login" className="hover:text-white transition-colors">Staff Investigation Workspace</Link></li>
            <li><Link to="/admin/login" className="hover:text-white transition-colors">Administrative Console</Link></li>
            <li><Link to="/register" className="hover:text-white transition-colors">Register Account</Link></li>
          </ul>
        </div>

        {/* AI Capabilities */}
        <div>
          <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3">AI Intelligence</h4>
          <ul className="space-y-2 text-xs text-slate-400">
            <li className="flex items-center gap-1.5"><Sparkles className="w-3 h-3 text-brand-400" /> Automated Categorization</li>
            <li className="flex items-center gap-1.5"><Sparkles className="w-3 h-3 text-brand-400" /> Priority & SLA Prediction</li>
            <li className="flex items-center gap-1.5"><Sparkles className="w-3 h-3 text-brand-400" /> Duplicate Ticket Detection</li>
            <li className="flex items-center gap-1.5"><Sparkles className="w-3 h-3 text-brand-400" /> Step-by-Step Resolution Assistant</li>
          </ul>
        </div>

        {/* Architecture & Tech Stack */}
        <div>
          <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3">Technology Stack</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Built with React, Vite, Tailwind CSS, Three.js, Framer Motion, Python FastAPI, SQLAlchemy, MySQL, and Google Gemini API.
          </p>
          <div className="mt-3 text-[11px] text-slate-500">
            Enterprise Grade • Role-Based RBAC • JWT Secure
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-8 border-t border-dark-border/60 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
        <p>© {new Date().getFullYear()} ResolveIQ AI. All rights reserved.</p>
        <p className="flex items-center gap-1">
          Designed for modern enterprise incident response
        </p>
      </div>
    </footer>
  );
};

export default Footer;
