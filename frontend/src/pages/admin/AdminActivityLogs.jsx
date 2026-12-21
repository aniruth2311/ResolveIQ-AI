import React, { useState, useEffect } from 'react';
import { History, Shield, Activity, Calendar, User, Search } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const AdminActivityLogs = () => {
  const toast = useToast();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        setLoading(true);
        const res = await api.get('/activity?limit=100');
        setLogs(res.data);
      } catch (err) {
        toast.error('Failed to load audit logs.');
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, []);

  const filteredLogs = logs.filter((log) => {
    const s = search.toLowerCase();
    return (
      log.action.toLowerCase().includes(s) ||
      log.entity_type.toLowerCase().includes(s) ||
      (log.user_email && log.user_email.toLowerCase().includes(s)) ||
      (log.details && log.details.toLowerCase().includes(s))
    );
  });

  return (
    <DashboardLayout
      title="Security & Platform Audit Logs"
      subtitle="Immutable event trail recording authentication events, ticket modifications, staff assignments, and administrative actions."
    >
      <div className="space-y-6">
        {/* Search */}
        <div className="glass-panel p-4 rounded-2xl border border-dark-border max-w-md">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search audit trail by action, user, or keywords..."
              className="w-full bg-dark-card border border-dark-border focus:border-brand-500 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none transition-all"
            />
          </div>
        </div>

        {/* Logs Table */}
        {loading ? (
          <LoadingSpinner text="Retrieving immutable audit trail..." />
        ) : (
          <div className="glass-panel rounded-2xl border border-dark-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-dark-card border-b border-dark-border text-slate-400 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Action Event</th>
                    <th className="py-3 px-4">Actor</th>
                    <th className="py-3 px-4">Entity</th>
                    <th className="py-3 px-4">Event Details</th>
                    <th className="py-3 px-4 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-border/60">
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-dark-card/50 transition-colors">
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="font-mono font-bold text-brand-300 bg-brand-950/60 border border-brand-800/40 px-2.5 py-1 rounded-md text-[11px]">
                          {log.action}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="font-medium text-slate-200">{log.user_email || 'System'}</span>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="text-[11px] font-semibold text-slate-400 uppercase">
                          {log.entity_type} {log.entity_id ? `#${log.entity_id}` : ''}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-slate-300 max-w-md">
                        <p className="truncate">{log.details || 'Operational event recorded.'}</p>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap text-slate-400">
                        {new Date(log.created_at).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminActivityLogs;
