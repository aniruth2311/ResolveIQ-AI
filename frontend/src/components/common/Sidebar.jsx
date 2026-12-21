import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  AlertCircle,
  Users,
  Briefcase,
  FolderTree,
  History,
  FileSpreadsheet,
  Settings,
  Sparkles,
  CheckCircle2,
  ListTodo,
} from 'lucide-react';

const Sidebar = ({ onOpenReportModal }) => {
  const { isAdmin, isStaff, isUser } = useAuth();

  const userLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'My Tickets', path: '/dashboard/issues', icon: AlertCircle },
    { name: 'Account Settings', path: '/profile', icon: Settings },
  ];

  const staffLinks = [
    { name: 'Workload Dashboard', path: '/staff/dashboard', icon: LayoutDashboard },
    { name: 'Assigned Issues', path: '/staff/issues', icon: ListTodo },
    { name: 'Staff Profile', path: '/profile', icon: Settings },
  ];

  const adminLinks = [
    { name: 'Overview Analytics', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'All Issues', path: '/admin/issues', icon: AlertCircle },
    { name: 'User Management', path: '/admin/users', icon: Users },
    { name: 'Staff Directory', path: '/admin/staff', icon: Briefcase },
    { name: 'Categories', path: '/admin/categories', icon: FolderTree },
    { name: 'Audit Logs', path: '/admin/activity', icon: History },
  ];

  const currentLinks = isAdmin ? adminLinks : isStaff ? staffLinks : userLinks;

  return (
    <aside className="w-64 shrink-0 hidden lg:flex flex-col bg-dark-surface border-r border-dark-border min-h-[calc(100vh-4rem)] p-4">
      {/* Quick Action for standard user */}
      {isUser && onOpenReportModal && (
        <button
          onClick={onOpenReportModal}
          className="mb-6 w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg shadow-brand-900/30 transition-all"
        >
          <Sparkles className="w-4 h-4" />
          Report New Issue
        </button>
      )}

      {/* Navigation Sections */}
      <div className="space-y-1">
        <p className="px-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
          {isAdmin ? 'Administration' : isStaff ? 'Staff Workspace' : 'User Portal'}
        </p>

        {currentLinks.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path.split('/').length <= 3}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-brand-600 text-white shadow-md shadow-brand-900/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-dark-card'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </div>

      {/* Footer Info Box */}
      <div className="mt-auto pt-6 border-t border-dark-border/60">
        <div className="bg-dark-card/60 border border-dark-border rounded-xl p-3">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-semibold text-white">ResolveIQ Engine</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            AI Triage & Auto-assignment active
          </p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
