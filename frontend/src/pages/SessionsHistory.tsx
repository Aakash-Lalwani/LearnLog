import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Navbar } from '../components/Navbar';
import { Clock, Plus, ChevronLeft, ChevronRight, Inbox, Trash2 } from 'lucide-react';
import { TableSkeleton } from '../components/SkeletonLoader';
import { useToast } from '../context/ToastContext';

interface StudySession {
  id: string;
  courseId: string;
  courseName: string;
  topic: string;
  durationMins: number;
  mood: string;
  understanding: number;
  notes?: string | null;
  sessionDate: string;
  sessionTime?: string | null;
  loggedAt: string;
}

interface PaginatedResponse {
  content: StudySession[];
  totalPages: number;
  number: number;
  first: boolean;
  last: boolean;
}

export const SessionsHistory: React.FC = () => {
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { showToast } = useToast();

  const pageSize = 8;

  const fetchSessions = async (pageNum: number) => {
    setLoading(true);
    try {
      const response = await api.get<PaginatedResponse>(`/api/v1/sessions?page=${pageNum}&size=${pageSize}`);
      setSessions(response.data.content);
      setTotalPages(response.data.totalPages);
      setPage(response.data.number);
    } catch (err: any) {
      setError('Failed to fetch study sessions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions(page);
  }, [page]);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this study session log?")) {
      return;
    }
    setDeletingId(id);
    try {
      await api.delete(`/api/v1/sessions/${id}`);
      showToast('Study session deleted successfully.', 'success');
      fetchSessions(page);
    } catch (err: any) {
      showToast('Failed to delete study session.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const getMoodIcon = (mood: string) => {
    switch (mood) {
      case 'FOCUSED': return '🎯';
      case 'DISTRACTED': return '📱';
      case 'BURNT_OUT': return '🔋';
      case 'MOTIVATED': return '⚡';
      default: return '📝';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">Study Sessions Journal</h1>
            <p className="text-sm text-slate-605 dark:text-slate-400 mt-1">Review your historical study session logs.</p>
          </div>
          <Link
            to="/sessions/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl transition-all duration-200 shadow-md shadow-teal-500/10 hover:shadow-teal-500/20"
          >
            <Plus className="h-4.5 w-4.5" />
            Log Session
          </Link>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-sm font-medium">
            {error}
          </div>
        )}

        {loading ? (
          <TableSkeleton />
        ) : sessions.length === 0 ? (
          <div className="text-center py-16 px-4 rounded-2xl bg-white dark:bg-slate-900/30 border border-slate-200 dark:border-slate-800 max-w-md mx-auto mt-6 shadow-sm">
            <div className="flex justify-center text-slate-405 dark:text-slate-600 mb-4 animate-pulse">
              <Inbox className="h-12 w-12" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Journal is empty</h3>
            <p className="text-sm text-slate-650 dark:text-slate-400 mt-1.5">
              You haven't logged any study sessions yet.
            </p>
            <Link
              to="/sessions/new"
              className="mt-5 inline-flex items-center gap-2 px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-lg text-xs transition-all shadow-md shadow-teal-500/10"
            >
              <Clock className="h-4 w-4" />
              Log Your First Session
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {/* List */}
            <div className="space-y-4">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 hover:border-brand-400 dark:hover:border-slate-700/60 transition-all duration-200 shadow-sm dark:shadow-none"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <Link to={`/courses/${session.courseId}`} className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:text-brand-750 dark:hover:text-brand-300 transition-colors uppercase tracking-wider">
                          {session.courseName}
                        </Link>
                        <span className="text-slate-300 dark:text-slate-700 text-xs">•</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {new Date(session.sessionDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          {session.sessionTime && ` at ${session.sessionTime.substring(0, 5)}`}
                        </span>
                      </div>
                      
                      <h3 className="text-base font-extrabold text-slate-850 dark:text-white pt-1">{session.topic}</h3>
                    </div>

                    {/* Metadata tags */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0 md:self-center">
                      <span className="px-2.5 py-0.5 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-405 border border-slate-200 dark:border-slate-800 text-xs font-medium">
                        {session.durationMins} mins
                      </span>
                      <span className="px-2.5 py-0.5 rounded-lg bg-teal-500/10 text-brand-650 dark:text-brand-400 border border-teal-500/20 text-xs font-medium uppercase flex items-center gap-1">
                        <span>{getMoodIcon(session.mood)}</span>
                        <span>{session.mood}</span>
                      </span>
                      <span className="px-2.5 py-0.5 rounded-lg bg-brand-500/10 text-brand-700 dark:text-brand-300 border border-brand-500/20 text-xs font-bold">
                        Understanding: {session.understanding}/10
                      </span>

                      {/* Delete */}
                      <button
                        onClick={() => handleDelete(session.id)}
                        disabled={deletingId === session.id}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-500/10 dark:hover:text-rose-450 transition-all ml-1"
                        title="Delete session log"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {session.notes && (
                    <div className="mt-3.5 bg-slate-50/50 dark:bg-slate-950/60 p-3.5 rounded-xl border border-slate-200/60 dark:border-slate-900 text-xs text-slate-650 dark:text-slate-300 leading-relaxed whitespace-pre-line italic">
                      "{session.notes}"
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-900">
                <button
                  onClick={() => setPage(Math.max(0, page - 1))}
                  disabled={page === 0 || loading}
                  className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all text-xs font-semibold flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>
                <span className="text-xs text-slate-500 dark:text-slate-450 font-medium">
                  Page {page + 1} of {totalPages}
                </span>
                <button
                  onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                  disabled={page === totalPages - 1 || loading}
                  className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all text-xs font-semibold flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        )}

      </main>
    </div>
  );
};
