import React from 'react';
import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ text = 'Loading ResolveIQ AI...' }) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 gap-3.5 text-center">
      <div className="relative">
        <div className="w-12 h-12 rounded-full border-2 border-brand-500/20 border-t-brand-500 animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <Loader2 className="w-5 h-5 text-brand-400 animate-pulse" />
        </div>
      </div>
      <p className="text-sm font-medium text-slate-400 animate-pulse">{text}</p>
    </div>
  );
};

export default LoadingSpinner;
