import React from 'react';

export const CardSkeleton: React.FC = () => {
  return (
    <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 animate-pulse space-y-4">
      <div className="flex justify-between items-start gap-4">
        <div className="space-y-2 flex-1">
          <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-full w-1/4" />
          <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-lg w-3/4" />
        </div>
        <div className="h-10 w-10 bg-slate-200 dark:bg-slate-800 rounded-xl" />
      </div>
      <div className="h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full w-full mt-6" />
      <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-800/40">
        <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded-lg w-1/3" />
        <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-lg w-1/4" />
      </div>
    </div>
  );
};

export const StatsSkeleton: React.FC = () => {
  return (
    <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 animate-pulse flex items-center gap-4">
      <div className="h-12 w-12 bg-slate-200 dark:bg-slate-800 rounded-xl shrink-0" />
      <div className="space-y-2 flex-1">
        <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-full w-1/3" />
        <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-lg w-1/2" />
      </div>
    </div>
  );
};

export const TableSkeleton: React.FC = () => {
  return (
    <div className="border border-slate-200/80 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 animate-pulse overflow-hidden">
      <div className="h-10 bg-slate-100 dark:bg-slate-950/40 border-b border-slate-200/85 dark:border-slate-800" />
      <div className="p-4 space-y-4">
        {[1, 2, 3, 4, 5].map((idx) => (
          <div key={idx} className="flex gap-4 items-center justify-between py-1 border-b border-slate-50 dark:border-slate-800/20 last:border-b-0">
            <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded-full w-1/6" />
            <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded-full w-2/6" />
            <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded-full w-1/12" />
            <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-full w-1/12" />
            <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded-full w-1/12" />
            <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded-full w-2/12" />
          </div>
        ))}
      </div>
    </div>
  );
};
