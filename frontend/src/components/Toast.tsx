import React, { useEffect } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { ToastType } from '../context/ToastContext';

interface ToastProps {
  id: string;
  message: string;
  type: ToastType;
  onDismiss: (id: string) => void;
}

export const Toast: React.FC<ToastProps> = ({ id, message, type, onDismiss }) => {
  useEffect(() => {
    // optional sound or animation hooks
  }, []);

  const getStyles = () => {
    switch (type) {
      case 'success':
        return {
          icon: <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />,
          border: 'border-emerald-500/20 dark:border-emerald-500/25',
          bg: 'bg-white/95 dark:bg-slate-900/90 shadow-emerald-500/5',
          line: 'bg-emerald-500',
        };
      case 'error':
        return {
          icon: <AlertCircle className="h-4 w-4 text-rose-500 shrink-0" />,
          border: 'border-rose-500/20 dark:border-rose-500/25',
          bg: 'bg-white/95 dark:bg-slate-900/90 shadow-rose-500/5',
          line: 'bg-rose-500',
        };
      case 'info':
      default:
        return {
          icon: <Info className="h-4 w-4 text-teal-500 shrink-0" />,
          border: 'border-teal-500/20 dark:border-teal-500/25',
          bg: 'bg-white/95 dark:bg-slate-900/90 shadow-teal-500/5',
          line: 'bg-teal-500',
        };
    }
  };

  const style = getStyles();

  return (
    <div
      className={`pointer-events-auto w-full max-w-sm rounded-xl border p-4 shadow-lg backdrop-blur-md flex items-start gap-3 relative overflow-hidden animate-toast ${style.border} ${style.bg}`}
      role="alert"
    >
      {/* Bottom sliding duration indicator line */}
      <div className={`absolute bottom-0 left-0 right-0 h-0.5 ${style.line} opacity-70`} />

      <div className="mt-0.5">{style.icon}</div>
      
      <div className="flex-1 min-w-0 pr-2">
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-normal">
          {message}
        </p>
      </div>

      <button
        onClick={() => onDismiss(id)}
        className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all shrink-0 -mt-1 -mr-1"
        aria-label="Dismiss toast"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
