import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { Navbar } from '../components/Navbar';
import { ArrowLeft, Trash2, Calendar, BookOpen, Clock, Smile, AlertTriangle } from 'lucide-react';
import { CardSkeleton, TableSkeleton } from '../components/SkeletonLoader';
import { useToast } from '../context/ToastContext';

interface CourseDetails {
  id: string;
  name: string;
  platform?: string | null;
  enrollmentReason: string;
  reasonNote?: string | null;
  initialConfidence?: number | null;
  expectedOutcome?: string | null;
  status: 'ACTIVE' | 'COMPLETED' | 'DROPPED';
  semester?: number | null;
  startDate?: string | null;
  endDate?: string | null;
  createdAt: string;
}

interface SessionLog {
  id: string;
  topic: string;
  durationMins: number;
  mood: string;
  understanding: number;
  notes?: string | null;
  sessionDate: string;
  sessionTime?: string | null;
}

export const CourseDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [course, setCourse] = useState<CourseDetails | null>(null);
  const [sessions, setSessions] = useState<SessionLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  useEffect(() => {
    const fetchCourseAndSessions = async () => {
      try {
        const [courseRes, sessionsRes] = await Promise.all([
          api.get<CourseDetails>(`/api/v1/courses/${id}`),
          api.get<SessionLog[]>(`/api/v1/courses/${id}/sessions`),
        ]);
        setCourse(courseRes.data);
        setSessions(sessionsRes.data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load course details.');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchCourseAndSessions();
  }, [id]);

  const handleStatusChange = async (newStatus: 'ACTIVE' | 'COMPLETED' | 'DROPPED') => {
    if (!course) return;
    setUpdating(true);
    try {
      const response = await api.put<CourseDetails>(`/api/v1/courses/${course.id}`, {
        name: course.name,
        platform: course.platform || undefined,
        enrollmentReason: course.enrollmentReason,
        reasonNote: course.reasonNote || undefined,
        initialConfidence: course.initialConfidence || undefined,
        expectedOutcome: course.expectedOutcome || undefined,
        status: newStatus,
        semester: course.semester || undefined,
        startDate: course.startDate || undefined,
        endDate: course.endDate || undefined,
      });
      setCourse(response.data);
      showToast('Course status updated successfully!', 'success');
    } catch (err: any) {
      showToast('Failed to update course status.', 'error');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!course) return;
    try {
      await api.delete(`/api/v1/courses/${course.id}`);
      showToast('Course deleted successfully.', 'success');
      navigate('/courses');
    } catch (err: any) {
      showToast('Failed to delete course.', 'error');
    }
  };

  const getReasonLabel = (reason: string) => {
    switch (reason) {
      case 'PASSION': return 'Passion & Interest';
      case 'PEER': return 'Peer Recommendation';
      case 'PLACEMENT': return 'Placement / Career Goal';
      case 'CURIOSITY': return 'Curiosity / Elective';
      case 'FORCED': return 'Forced / Mandatory Requirement';
      default: return reason;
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

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
          <div className="mb-6 h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded animate-pulse"></div>
          
          <div className="p-6 sm:p-8 rounded-2xl glass-panel mb-8 animate-pulse">
            <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-1/3 mb-2"></div>
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/4"></div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <CardSkeleton />
            </div>
            <div className="lg:col-span-2">
              <TableSkeleton />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col items-center justify-center text-center">
          <AlertTriangle className="h-12 w-12 text-rose-500 mb-4" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Error Loading Course</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 max-w-md">{error || 'The requested course could not be found or you do not have permission to view it.'}</p>
          <Link to="/courses" className="mt-6 px-4 py-2 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold transition-colors shadow-sm">
            Back to Courses
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        
        {/* Back Link */}
        <div className="mb-6">
          <Link to="/courses" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors">
            <ArrowLeft className="h-4 w-4" />
            Back to My Courses
          </Link>
        </div>

        {/* Course Header Banner */}
        <div className="p-6 sm:p-8 rounded-2xl glass-panel border border-slate-200 dark:border-slate-850 mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/5 rounded-full blur-3xl -z-10"></div>
          
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{course.name}</h1>
              <p className="text-sm text-brand-600 dark:text-brand-400 font-medium mt-1.5">{course.platform || 'Local / On-Site'}</p>
              
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-4 text-xs text-slate-500 dark:text-slate-400">
                {course.semester && (
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    Semester {course.semester}
                  </span>
                )}
                {course.startDate && (
                  <span>Started {new Date(course.startDate).toLocaleDateString()}</span>
                )}
              </div>
            </div>

            {/* Actions Toolbar */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Status Select dropdown */}
              <div>
                <select
                  disabled={updating}
                  value={course.status}
                  onChange={(e) => handleStatusChange(e.target.value as any)}
                  className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 focus:outline-none focus:border-brand-500 cursor-pointer disabled:opacity-50 transition-all uppercase"
                >
                  <option value="ACTIVE">Status: Active</option>
                  <option value="COMPLETED">Status: Completed</option>
                  <option value="DROPPED">Status: Dropped</option>
                </select>
              </div>

              {/* Log Session CTA */}
              <Link
                to={`/sessions/new?courseId=${course.id}`}
                className="px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-teal-500/10 flex items-center gap-1.5"
              >
                <Clock className="h-4 w-4" />
                Log Session
              </Link>

              {/* Delete Course Button */}
              {deleteConfirm ? (
                <div className="flex items-center gap-1.5 bg-rose-500/10 border border-rose-500/20 p-1 rounded-xl">
                  <button
                    onClick={handleDelete}
                    className="px-2.5 py-1 bg-rose-500 hover:bg-rose-600 text-white text-[10px] font-bold rounded-lg transition-all"
                  >
                    Confirm
                  </button>
                  <button
                    onClick={() => setDeleteConfirm(false)}
                    className="px-2.5 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-bold rounded-lg transition-all"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setDeleteConfirm(true)}
                  className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-rose-600 dark:text-rose-450 hover:bg-rose-500/10 hover:border-rose-500/20 transition-all shadow-sm"
                  title="Delete Course"
                >
                  <Trash2 className="h-4.5 w-4.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Detailed Information Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Metadata Parameters Column */}
          <div className="lg:col-span-1 space-y-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/65 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none space-y-5">
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider">Course Parameters</h3>
              
              <div>
                <span className="text-slate-500 dark:text-slate-400 text-xs block">Enrollment Reason</span>
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5 block">
                  {getReasonLabel(course.enrollmentReason)}
                </span>
                {course.reasonNote && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 p-3 rounded-lg border border-slate-200 dark:border-slate-800 mt-2 leading-relaxed italic">
                    "{course.reasonNote}"
                  </p>
                )}
              </div>

              {course.initialConfidence && (
                <div>
                  <span className="text-slate-500 dark:text-slate-400 text-xs block mb-1">Initial Confidence</span>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 font-bold text-brand-600 dark:text-brand-400">
                      <Smile className="h-4 w-4" />
                      {course.initialConfidence}/10
                    </div>
                    <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-brand-500" style={{ width: `${course.initialConfidence * 10}%` }}></div>
                    </div>
                  </div>
                </div>
              )}

              {course.expectedOutcome && (
                <div>
                  <span className="text-slate-500 dark:text-slate-400 text-xs block">Expected Outcome</span>
                  <p className="text-xs text-slate-700 dark:text-slate-350 mt-1 leading-relaxed whitespace-pre-line">
                    {course.expectedOutcome}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Session Logs List Column */}
          <div className="lg:col-span-2 space-y-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/65 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider">Session History</h3>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-650 dark:text-slate-300 text-xs font-semibold">
                  {sessions.length} sessions
                </span>
              </div>

              {sessions.length === 0 ? (
                <div className="text-center py-12 px-4 bg-slate-50/50 dark:bg-slate-950/40 rounded-xl border border-slate-200 dark:border-slate-900/60 max-w-sm mx-auto">
                  <BookOpen className="h-8 w-8 text-slate-400 dark:text-slate-600 mx-auto mb-3 animate-pulse" />
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">No sessions logged</h4>
                  <p className="text-xs text-slate-550 dark:text-slate-400 mt-1">You haven't recorded any study sessions for this course yet.</p>
                  <Link
                    to={`/sessions/new?courseId=${course.id}`}
                    className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-lg text-xs transition-all"
                  >
                    <Clock className="h-3.5 w-3.5" />
                    Record First Session
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {sessions.map((session) => (
                    <div
                      key={session.id}
                      className="p-4 rounded-xl bg-slate-50/40 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-750 hover:bg-slate-50 dark:hover:bg-slate-950 transition-all duration-200"
                    >
                      <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-2 mb-2">
                        <div>
                          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">{session.topic}</h4>
                          <span className="text-[10px] text-slate-500 dark:text-slate-450">
                            {new Date(session.sessionDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            {session.sessionTime && ` at ${session.sessionTime.substring(0, 5)}`}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-slate-200/50 dark:bg-slate-800 text-[10px] font-medium text-slate-700 dark:text-slate-300">
                            {session.durationMins} mins
                          </span>
                          <span className="px-2 py-0.5 rounded bg-teal-500/10 text-[10px] font-medium text-brand-650 dark:text-brand-400 border border-teal-500/20 uppercase flex items-center gap-1">
                            <span>{getMoodIcon(session.mood)}</span>
                            <span>{session.mood}</span>
                          </span>
                          <span className="px-2 py-0.5 rounded bg-brand-500/10 text-[10px] font-bold text-brand-600 dark:text-brand-300 border border-brand-500/15">
                            U: {session.understanding}/10
                          </span>
                        </div>
                      </div>
                      
                      {session.notes && (
                        <p className="text-xs text-slate-650 dark:text-slate-400 bg-white/70 dark:bg-slate-900/50 p-2.5 rounded-lg border border-slate-200 dark:border-slate-900 mt-2.5 leading-relaxed">
                          {session.notes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>

      </main>
    </div>
  );
};
