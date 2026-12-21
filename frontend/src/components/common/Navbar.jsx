import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  Shield,
  Layers,
  Bell,
  User,
  LogOut,
  ChevronDown,
  Sparkles,
  PlusCircle,
  Menu,
  X,
  Check,
  ExternalLink,
} from 'lucide-react';

const Navbar = ({ onOpenReportModal }) => {
  const { user, isAuthenticated, isAdmin, isStaff, logout } = useAuth();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Fetch notifications for logged-in user
  useEffect(() => {
    if (isAuthenticated) {
      api.get('/notifications')
        .then((res) => setNotifications(res.data))
        .catch((err) => console.warn('Could not fetch notifications:', err));
    }
  }, [isAuthenticated]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all/mark');
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardPath = () => {
    if (isAdmin) return '/admin/dashboard';
    if (isStaff) return '/staff/dashboard';
    return '/dashboard';
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-dark-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 via-indigo-600 to-sky-500 flex items-center justify-center text-white shadow-lg shadow-brand-900/30 group-hover:scale-105 transition-transform">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-lg font-black tracking-tight text-white flex items-center gap-1">
              ResolveIQ <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-sky-400">AI</span>
            </span>
            <span className="hidden sm:block text-[10px] text-slate-400 font-medium tracking-wider uppercase">
              Intelligent Resolution Platform
            </span>
          </div>
        </Link>

        {/* Public Desktop Navigation */}
        {!isAuthenticated && (
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <a href="/#features" className="hover:text-white transition-colors">Features</a>
            <a href="/#how-it-works" className="hover:text-white transition-colors">How It Works</a>
            <a href="/#ai-capabilities" className="hover:text-white transition-colors flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-brand-400" />
              AI Engine
            </a>
            <Link to="/staff/login" className="hover:text-white transition-colors text-slate-400 hover:text-slate-200">
              Staff Portal
            </Link>
          </nav>
        )}

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          {!isAuthenticated ? (
            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                to="/login"
                className="px-3 sm:px-4 py-2 text-sm font-medium text-slate-200 hover:text-white hover:bg-slate-800/60 rounded-xl transition-all"
              >
                Log In
              </Link>
              <Link
                to="/admin/login"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-brand-300 bg-brand-950/60 hover:bg-brand-900/60 border border-brand-800/50 rounded-xl transition-all"
              >
                <Shield className="w-3.5 h-3.5" />
                Admin Portal
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 rounded-xl shadow-md shadow-brand-900/30 transition-all"
              >
                Get Started
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              {/* Quick Report Button for users */}
              {!isAdmin && !isStaff && onOpenReportModal && (
                <button
                  onClick={onOpenReportModal}
                  className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-500 rounded-xl shadow-md transition-all"
                >
                  <PlusCircle className="w-4 h-4" />
                  Report Issue
                </button>
              )}

              {/* Role Indicator Pill */}
              <span
                className={`hidden md:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
                  isAdmin
                    ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                    : isStaff
                    ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30'
                    : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                }`}
              >
                {isAdmin ? 'Admin' : isStaff ? 'Staff' : 'User'}
              </span>

              {/* Notification Bell Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifs(!showNotifs)}
                  className="relative p-2 text-slate-300 hover:text-white hover:bg-slate-800/60 rounded-xl transition-all"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotifs && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-dark-surface border border-dark-border rounded-2xl shadow-2xl p-4 z-50 animate-in fade-in zoom-in-95">
                    <div className="flex items-center justify-between pb-3 border-b border-dark-border mb-3">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-white">Notifications</h4>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-300 font-medium">
                          {unreadCount} new
                        </span>
                      </div>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllRead}
                          className="text-xs text-brand-400 hover:text-brand-300 font-medium"
                        >
                          Mark all as read
                        </button>
                      )}
                    </div>

                    <div className="max-h-72 overflow-y-auto space-y-2 text-xs">
                      {notifications.length === 0 ? (
                        <p className="text-slate-400 py-6 text-center">No notifications right now.</p>
                      ) : (
                        notifications.slice(0, 10).map((n) => (
                          <div
                            key={n.id}
                            className={`p-3 rounded-xl border transition-colors ${
                              n.is_read
                                ? 'bg-dark-card/50 border-transparent text-slate-400'
                                : 'bg-brand-950/30 border-brand-800/40 text-slate-200'
                            }`}
                          >
                            <p className="font-semibold text-white mb-0.5">{n.title}</p>
                            <p className="leading-relaxed">{n.message}</p>
                            <span className="text-[10px] text-slate-500 mt-1 block">
                              {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Avatar & Menu */}
              <div className="relative">
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-800/60 transition-all text-slate-200"
                >
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center font-bold text-white text-xs">
                    {user?.full_name ? user.full_name[0].toUpperCase() : 'U'}
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {showProfileMenu && (
                  <div className="absolute right-0 mt-2 w-56 bg-dark-surface border border-dark-border rounded-2xl shadow-2xl p-2 z-50">
                    <div className="px-3 py-2 border-b border-dark-border mb-1">
                      <p className="text-sm font-bold text-white truncate">{user?.full_name}</p>
                      <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                    </div>

                    <Link
                      to={getDashboardPath()}
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-200 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
                    >
                      <Layers className="w-4 h-4 text-brand-400" />
                      Dashboard
                    </Link>

                    <Link
                      to="/profile"
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-200 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
                    >
                      <User className="w-4 h-4 text-indigo-400" />
                      Account Settings
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-950/40 rounded-xl transition-colors mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Mobile menu trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-slate-400 hover:text-white rounded-lg"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && !isAuthenticated && (
        <div className="md:hidden glass-panel border-b border-dark-border px-4 py-4 space-y-3">
          <a href="/#features" className="block text-sm text-slate-300">Features</a>
          <a href="/#how-it-works" className="block text-sm text-slate-300">How It Works</a>
          <a href="/#ai-capabilities" className="block text-sm text-slate-300">AI Engine</a>
          <Link to="/admin/login" className="block text-sm text-brand-300">Admin Portal</Link>
          <Link to="/staff/login" className="block text-sm text-sky-300">Staff Portal</Link>
        </div>
      )}
    </header>
  );
};

export default Navbar;
