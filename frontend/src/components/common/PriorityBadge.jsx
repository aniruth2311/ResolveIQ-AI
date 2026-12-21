import React from 'react';
import { ArrowDown, Minus, ArrowUp, AlertOctagon } from 'lucide-react';

const PRIORITY_CONFIG = {
  low: {
    label: 'Low',
    icon: ArrowDown,
    color: 'text-slate-400 bg-slate-800/60 border-slate-700/60',
  },
  medium: {
    label: 'Medium',
    icon: Minus,
    color: 'text-sky-400 bg-sky-950/40 border-sky-800/40',
  },
  high: {
    label: 'High',
    icon: ArrowUp,
    color: 'text-amber-400 bg-amber-950/40 border-amber-800/40',
  },
  critical: {
    label: 'Critical',
    icon: AlertOctagon,
    color: 'text-rose-400 bg-rose-950/50 border-rose-800/50 animate-pulse',
  },
};

const PriorityBadge = ({ priority }) => {
  const normPriority = (priority || 'medium').toLowerCase();
  const config = PRIORITY_CONFIG[normPriority] || PRIORITY_CONFIG.medium;
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium border ${config.color}`}
    >
      <Icon className="w-3 h-3" />
      {config.label}
    </span>
  );
};

export default PriorityBadge;
