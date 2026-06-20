import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import api from '../api/axios';
import { StudentJournalResponse, MentorCommentResponse } from '../types/mentor';
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Flame,
  Award,
  AlertTriangle,
  Send,
  Trash2,
  Inbox,
  BrainCircuit,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CardSkeleton, StatsSkeleton, TableSkeleton } from '../components/SkeletonLoader';
import { useToast } from '../context/ToastContext';

export const MentorStudentJournal: React.FC = () => {
  const { studentId } = useParams<{ studentId: string }>();
  const { user: mentorUser } = useAuth();
  const [data, setData] = useState<StudentJournalResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { showToast } = useToast();

  // Comment input state
  const [message, setMessage] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  const fetchJournal = async () => {
    try {
      const res = await api.get<StudentJournalResponse>(`/api/v1/mentor/students/${studentId}/journal`);
      setData(res.data);
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.message || 'Failed to retrieve student progress journal.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (studentId) {
      fetchJournal();
    }
  }, [studentId]);

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setSubmittingComment(true);
    try {
      const res = await api.post<MentorCommentResponse>(
        `/api/v1/mentor/students/${studentId}/comment`,
        { message }
      );
      if (data) {
        setData({
          ...data,
          comments: [res.data, ...data.comments],
        });
      }
      setMessage('');
      showToast('Guidance feedback posted successfully.', 'success');
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to submit feedback.', 'error');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return;

    try {
      await api.delete(`/api/v1/mentor/comments/${commentId}`);
      if (data) {
        setData({
          ...data,
          comments: data.comments.filter((c) => c.id !== commentId),
        });
      }
      showToast('Guidance comment deleted successfully.', 'success');
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to delete comment.', 'error');
    }
  };

  const getReasonBadgeStyle = (reason: string) => {
    switch (reason) {
      case 'PASSION': return 'bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/20';
      case 'PEER': return 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20';
      case 'PLACEMENT': return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20';
      case 'CURIOSITY': return 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20';
      case 'FORCED': return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
      default: return 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20';
    }
  };

  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'bg-emerald-500/10 text-emerald-650 dark:text-emerald-400 border-emerald-500/20';
      case 'COMPLETED': return 'bg-slate-100 dark:bg-slate-805 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
      case 'DROPPED': return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20';
      default: return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400';
    }
  };

  const getMoodBadgeStyle = (mood: string) => {
    switch (mood) {
      case 'FOCUSED': return 'bg-teal-500/15 text-teal-650 dark:text-teal-400 border-teal-500/30';
      case 'MOTIVATED': return 'bg-emerald-500/15 text-emerald-650 dark:text-emerald-400 border-emerald-500/30';
      case 'DISTRACTED': return 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30';
      case 'BURNT_OUT': return 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30';
      default: return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400';
    }
  };

  const getUnderstandingStyle = (score: number | undefined | null) => {
    if (score === null || score === undefined) return 'text-slate-550 dark:text-slate-400';
    if (score >= 8) return 'text-emerald-600 dark:text-emerald-400';
    if (score >= 5) return 'text-amber-600 dark:text-amber-400';
    return 'text-rose-605 dark:text-rose-400';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
          <div className="mb-6 h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded animate-pulse"></div>
          <div className="mb-8 p-6 rounded-2xl glass-panel animate-pulse">
            <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-1/3 mb-2 animate-pulse"></div>
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/4 animate-pulse"></div>
          </div>
          <div className="space-y-8">
            <CardSkeleton />
            <TableSkeleton />
          </div>
        </main>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <div className="p-3.5 rounded-full bg-rose-500/10 text-rose-500 dark:text-rose-400 border border-rose-500/25 mb-4">
            <AlertTriangle className="h-8 w-8" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Journal Access Error</h2>
          <p className="text-sm text-slate-605 dark:text-slate-400 mt-1.5 max-w-md mx-auto">{error}</p>
          <Link
            to="/mentor"
            className="mt-6 flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-805 dark:text-slate-200 transition-all font-semibold shadow-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const { profile, courses, recentSessions, latestReport, comments } = data;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 flex flex-col relative">
      
      {/* SECTION 1: READ-ONLY BANNER */}
      <div className="sticky top-0 z-50 w-full bg-teal-600 text-slate-950 py-1.5 px-4 text-center text-[10px] font-black uppercase tracking-widest shadow-md flex items-center justify-center gap-2">
        <ShieldCheck className="h-4 w-4 shrink-0" />
        <span>Read-Only Workspace — Student Progress Journal Viewer</span>
      </div>

      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        
        {/* Navigation back */}
        <div className="mb-6">
          <Link
            to="/mentor"
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-all font-semibold"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to students roster
          </Link>
        </div>

        {/* SECTION 2: Student Profile Card */}
        <div className="mb-8 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/5 rounded-full blur-3xl -z-10"></div>
          <div className="flex flex-col md:flex-row justify-between gap-4">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-brand-605 dark:text-brand-400">Student Profile</span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">{profile.name}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-405 mt-0.5">{profile.email}</p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-2 text-xs border-t md:border-t-0 md:border-l border-slate-105 dark:border-slate-800/80 pt-4 md:pt-0 md:pl-6 shrink-0">
              <div>
                <span className="text-[10px] text-slate-500 dark:text-slate-450 font-semibold uppercase">Stream</span>
                <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">{profile.stream || 'Not Set'}</p>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 dark:text-slate-455 font-semibold uppercase">Semester Yr</span>
                <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">{profile.year ? `Year ${profile.year}` : 'Not Set'}</p>
              </div>
              <div className="col-span-2 md:col-span-1">
                <span className="text-[10px] text-slate-500 dark:text-slate-455 font-semibold uppercase">College Institution</span>
                <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5 line-clamp-1">{profile.college || 'Not Set'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Grid layout for major content blocks */}
        <div className="space-y-8">
          
          {/* SECTION 3: Courses Grid */}
          <div>
            <div className="mb-4">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-brand-600 dark:text-brand-400" />
                Enrolled Academic Courses
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-450 mt-0.5">Enrolled courses and initial learning motivators.</p>
            </div>
            
            {courses.length === 0 ? (
              <div className="text-center py-10 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/30 shadow-sm dark:shadow-none">
                <Inbox className="h-8 w-8 mx-auto text-slate-400 dark:text-slate-600 mb-2" />
                <p className="text-xs text-slate-500">No courses defined by student yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.map((course) => (
                  <div
                    key={course.id}
                    className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between shadow-sm dark:shadow-none"
                  >
                    <div>
                      <div className="flex justify-between items-start gap-3 mb-3">
                        <span className={`px-2 py-0.5 rounded border text-[9px] font-bold ${getStatusBadgeStyle(course.status)}`}>
                          {course.status}
                        </span>
                        <span className="text-[9px] font-semibold text-slate-500">
                          Started: {course.startDate ? new Date(course.startDate).toLocaleDateString() : 'Pending'}
                        </span>
                      </div>
                      <h4 className="text-sm font-extrabold text-slate-850 dark:text-white line-clamp-1">{course.name}</h4>
                      <p className="text-[10px] text-slate-500 dark:text-slate-405 mt-0.5">Platform: {course.platform || 'Classroom'}</p>
                      
                      {course.expectedOutcome && (
                        <p className="text-xs text-slate-600 dark:text-slate-500 mt-3 line-clamp-2 italic bg-slate-50 dark:bg-slate-950/20 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800/40">
                          "{course.expectedOutcome}"
                        </p>
                      )}
                    </div>
                    
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/50 flex justify-between items-center text-[10px]">
                      <span className="text-slate-500 font-medium">Motivation Type</span>
                      <span className={`px-2 py-0.5 rounded border ${getReasonBadgeStyle(course.enrollmentReason)} font-bold`}>
                        {course.enrollmentReason}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* SECTION 4: Recent Study Sessions Table */}
          <div>
            <div className="mb-4">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="h-5 w-5 text-brand-655 dark:text-brand-400" />
                Recent Study Sessions Journal
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Showing latest 20 study blocks logged by the student.</p>
            </div>

            {recentSessions.length === 0 ? (
              <div className="text-center py-10 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/30 shadow-sm dark:shadow-none">
                <Inbox className="h-8 w-8 mx-auto text-slate-400 dark:text-slate-600 mb-2" />
                <p className="text-xs text-slate-500">No study sessions logged yet.</p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm dark:shadow-none">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-950/40 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Topic / Core Focus</th>
                        <th className="py-3 px-4">Duration</th>
                        <th className="py-3 px-4">Mood</th>
                        <th className="py-3 px-4 text-center">Understanding</th>
                        <th className="py-3 px-4">Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 text-slate-700 dark:text-slate-200">
                      {recentSessions.map((session) => (
                        <tr key={session.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-all animate-toast">
                          <td className="py-3 px-4 font-semibold whitespace-nowrap">
                            {new Date(session.sessionDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                          </td>
                          <td className="py-3 px-4 font-bold text-slate-900 dark:text-white max-w-xs truncate" title={session.topic}>
                            {session.topic}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap font-medium">{session.durationMins} mins</td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className={`px-2.5 py-0.5 rounded border text-[9px] font-black ${getMoodBadgeStyle(session.mood)}`}>
                              {session.mood}
                            </span>
                          </td>
                          <td className={`py-3 px-4 text-center font-bold whitespace-nowrap ${getUnderstandingStyle(session.understanding)}`}>
                            {session.understanding ? `${session.understanding}/10` : '—'}
                          </td>
                          <td className="py-3 px-4 text-slate-500 dark:text-slate-400 max-w-sm truncate" title={session.notes || ''}>
                            {session.notes || <span className="italic text-slate-450 dark:text-slate-600">No notes</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Grid for AI Report + Comments Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* SECTION 5: AI Behavior Report Card */}
            <div className="lg:col-span-2">
              <div className="mb-4">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <BrainCircuit className="h-5 w-5 text-brand-605 dark:text-brand-400" />
                  AI Study Coach Intelligence
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Automated heuristics checking consistency, burnout and fatigue points.</p>
              </div>

              {!latestReport ? (
                <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/30 text-center text-slate-500 text-xs py-14 shadow-sm dark:shadow-none">
                  <AlertTriangle className="h-8 w-8 mx-auto text-slate-400 dark:text-slate-600 mb-2" />
                  No behavioral report generated yet for this student.
                </div>
              ) : (
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/5 rounded-full blur-3xl -z-10"></div>
                  
                  {/* Scores row */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 text-center">
                      <span className="text-[10px] text-slate-500 dark:text-slate-405 font-bold uppercase">Focus Score</span>
                      <h4 className="text-xl font-black text-slate-800 dark:text-white mt-1">{latestReport.focusScore}%</h4>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 text-center">
                      <span className="text-[10px] text-slate-500 dark:text-slate-405 font-bold uppercase">Discipline</span>
                      <h4 className="text-xl font-black text-slate-800 dark:text-white mt-1">{latestReport.disciplineScore}%</h4>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-855 text-center col-span-2 sm:col-span-1">
                      <span className="text-[10px] text-slate-500 dark:text-slate-405 font-bold uppercase">Burnout Risk</span>
                      <div className="mt-1">
                        <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-black uppercase ${
                          latestReport.burnoutRisk.toUpperCase() === 'HIGH' ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/25' :
                          latestReport.burnoutRisk.toUpperCase() === 'MEDIUM' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/25' :
                          'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25'
                        }`}>
                          {latestReport.burnoutRisk}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Metrics */}
                  <div className="space-y-3.5 mb-6 pt-2 border-t border-slate-100 dark:border-slate-800/60 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 dark:text-slate-405 font-medium">Optimal Time Window</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-850">{latestReport.bestTimeSlot}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 dark:text-slate-405 font-medium">Most Avoided Subject</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-850">{latestReport.mostAvoided}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 dark:text-slate-405 font-medium">Last Evaluation Date</span>
                      <span className="font-medium text-slate-600 dark:text-slate-400">
                        {new Date(latestReport.generatedAt).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800/60">
                    <h5 className="text-[11px] font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-3 flex items-center gap-1.5">
                      <Zap className="h-3.5 w-3.5 text-brand-605 dark:text-teal-400" />
                      Guidance Recommendations
                    </h5>
                    {latestReport.insightBullets.length === 0 ? (
                      <p className="text-xs text-slate-500 italic">No recommendations details provided.</p>
                    ) : (
                      <ul className="space-y-2 text-xs text-slate-650 dark:text-slate-300 pl-1">
                        {latestReport.insightBullets.map((bullet, idx) => (
                          <li key={idx} className="flex items-start gap-2 leading-relaxed">
                            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-teal-500 shrink-0"></span>
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                </div>
              )}
            </div>

            {/* SECTION 6: Feedback / Comments Panel */}
            <div>
              <div className="mb-4">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Award className="h-5 w-5 text-brand-650 dark:text-brand-400" />
                  Advisor Guidance
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Post study reviews and habits correction feedback.</p>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col h-[480px] shadow-sm dark:shadow-none">
                
                {/* Comments List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3.5 min-h-0">
                  {comments.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-6">
                      <Inbox className="h-7 w-7 text-slate-400 dark:text-slate-600 mb-2 animate-bounce" />
                      <p className="text-xs font-semibold text-slate-650 dark:text-slate-400">No coaching comments posted</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Leave comments below to guide study habits.</p>
                    </div>
                  ) : (
                    comments.map((c) => {
                      const isOwnComment = mentorUser && c.mentorId === mentorUser.id;
                      return (
                        <div key={c.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-850 text-xs">
                          <div className="flex justify-between items-start gap-2">
                            <span className="text-[9px] font-black text-brand-650 dark:text-teal-400 uppercase tracking-wider">
                              {isOwnComment ? 'You (Advisor)' : 'Academic Coach'}
                            </span>
                            <span className="text-[9px] text-slate-500">
                              {new Date(c.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          
                          <p className="text-slate-705 dark:text-slate-200 mt-1.5 leading-relaxed break-words whitespace-pre-wrap">
                            {c.message}
                          </p>

                          {isOwnComment && (
                            <div className="flex justify-end mt-2 pt-1.5 border-t border-slate-100 dark:border-slate-850/60">
                              <button
                                onClick={() => handleDeleteComment(c.id)}
                                className="text-[9px] font-bold text-slate-400 hover:text-rose-600 flex items-center gap-1 transition-all py-1 px-1.5 rounded hover:bg-rose-500/5"
                                title="Delete your comment"
                              >
                                <Trash2 className="h-3 w-3" />
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Post Comment Form */}
                <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 rounded-b-2xl">
                  <form onSubmit={handlePostComment} className="flex flex-col gap-2">
                    <textarea
                      placeholder="Type feedback, suggestions or correction details here..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      maxLength={1000}
                      rows={3}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-250 focus:outline-none focus:border-brand-500 transition-all font-medium placeholder-slate-450 dark:placeholder-slate-600 resize-none shadow-sm"
                      required
                    />
                    <button
                      type="submit"
                      disabled={submittingComment || !message.trim()}
                      className="flex items-center justify-center gap-2 px-3 py-2 bg-brand-500 hover:bg-brand-600 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-500 text-white font-bold rounded-xl transition-all duration-200 text-xs shadow-md shadow-teal-500/5"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {submittingComment ? 'Sending...' : 'Post Guidance'}
                    </button>
                  </form>
                </div>

              </div>
            </div>

          </div>

        </div>

      </main>
    </div>
  );
};
