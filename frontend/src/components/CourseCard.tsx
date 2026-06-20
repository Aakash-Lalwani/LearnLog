import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, MapPin, Smile } from 'lucide-react';

export interface CourseType {
  id: string;
  name: string;
  platform?: string | null;
  enrollmentReason: string;
  reasonNote?: string | null;
  initialConfidence?: number | null;
  status: 'ACTIVE' | 'COMPLETED' | 'DROPPED';
  semester?: number | null;
  startDate?: string | null;
  endDate?: string | null;
  createdAt: string;
}

interface CourseCardProps {
  course: CourseType;
}

export const CourseCard: React.FC<CourseCardProps> = ({ course }) => {
  const getReasonColor = (reason: string) => {
    switch (reason) {
      case 'PASSION': return 'bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/20';
      case 'PEER': return 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20';
      case 'PLACEMENT': return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20';
      case 'CURIOSITY': return 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20';
      case 'FORCED': return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
      default: return 'bg-slate-550/10 text-slate-600 dark:text-slate-400 border-slate-550/20';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'bg-emerald-500/10 text-emerald-650 dark:text-emerald-400 border-emerald-500/20';
      case 'COMPLETED': return 'bg-brand-500/10 text-brand-600 dark:text-brand-400 border-brand-500/20';
      case 'DROPPED': return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20';
      default: return 'bg-slate-550/10 text-slate-605 dark:text-slate-400 border-slate-550/20';
    }
  };

  return (
    <Link
      to={`/courses/${course.id}`}
      className="block p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-brand-400 dark:hover:border-slate-700 hover:bg-slate-50/50 dark:hover:bg-slate-900/80 transition-all duration-300 group shadow-sm dark:shadow-none"
    >
      <div className="flex justify-between items-start gap-4 mb-4">
        <div>
          <span className={`inline-block px-2.5 py-0.5 text-[10px] font-bold rounded border uppercase ${getStatusColor(course.status)} mb-2`}>
            {course.status}
          </span>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-brand-500 dark:group-hover:text-brand-400 transition-colors line-clamp-1">
            {course.name}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" />
            {course.platform || 'Local/In-Person'}
          </p>
        </div>
        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 group-hover:bg-brand-500/10 group-hover:border-brand-500/20 transition-all duration-300 text-slate-500 dark:text-slate-400 group-hover:text-brand-500 dark:group-hover:text-brand-400">
          <BookOpen className="h-5 w-5" />
        </div>
      </div>

      <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800/60">
        <div className="flex justify-between items-center text-xs">
          <span className="text-slate-500 dark:text-slate-400">Reason</span>
          <span className={`px-2 py-0.5 rounded border text-[10px] font-semibold tracking-wider ${getReasonColor(course.enrollmentReason)}`}>
            {course.enrollmentReason}
          </span>
        </div>

        {course.initialConfidence && (
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-500 dark:text-slate-400">Initial Confidence</span>
            <span className="flex items-center gap-1 font-bold text-slate-700 dark:text-slate-350">
              <Smile className="h-3.5 w-3.5 text-brand-500 dark:text-brand-400" />
              {course.initialConfidence}/10
            </span>
          </div>
        )}

        {course.semester && (
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-500 dark:text-slate-400">Semester</span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">Sem {course.semester}</span>
          </div>
        )}
      </div>
    </Link>
  );
};
