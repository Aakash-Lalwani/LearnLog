import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import api from '../api/axios';
import { MentorStudentResponse } from '../types/mentor';
import {
  Users,
  AlertTriangle,
  Award,
  ChevronRight,
  Activity,
  UserCheck,
  Search
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CardSkeleton, StatsSkeleton } from '../components/SkeletonLoader';

export const MentorDashboard: React.FC = () => {
  const { user } = useAuth();
  const [students, setStudents] = useState<MentorStudentResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchStudents = async () => {
    try {
      const res = await api.get<MentorStudentResponse[]>('/api/v1/mentor/students');
      setStudents(res.data);
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch linked students list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const totalStudents = students.length;
  const atRiskStudents = students.filter((s) => s.totalSessions === 0).length;

  const getStudentFocusScore = (s: MentorStudentResponse) => {
    if (s.totalSessions === 0) return 0;
    const score = Math.round((s.avgUnderstanding * 7) + (s.currentStreak * 6));
    return Math.min(100, Math.max(30, score));
  };

  const avgFocusScore = totalStudents === 0 ? 0 :
    Math.round(students.reduce((sum, s) => sum + getStudentFocusScore(s), 0) / totalStudents);

  const filteredStudents = students.filter((s) =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.college && s.college.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        
        {/* Welcome Header */}
        <div className="mb-8 p-6 rounded-2xl glass-panel relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/5 rounded-full blur-3xl -z-10"></div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold text-brand-605 dark:text-brand-400 uppercase tracking-widest">Mentor Portal</span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
                Welcome, {user?.name || 'Academic Coach'}
              </h1>
              <p className="text-sm text-slate-605 dark:text-slate-400 mt-1.5 italic">
                Monitor linked students, analyze learning performance, and leave behavior guidance.
              </p>
            </div>
            
            <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm shrink-0">
              <UserCheck className="h-4.5 w-4.5 text-brand-600 dark:text-teal-400" />
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Authorized Advisor
              </span>
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none flex items-center gap-4 relative overflow-hidden">
            <div className="p-3 rounded-xl bg-teal-500/10 text-brand-650 dark:text-brand-400 border border-teal-500/20">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 dark:text-slate-400">Linked Students</span>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">{totalStudents}</h3>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none flex items-center gap-4 relative overflow-hidden">
            <div className="p-3 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 dark:text-slate-400">Inactive / At Risk</span>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">{atRiskStudents}</h3>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none flex items-center gap-4 relative overflow-hidden">
            <div className="p-3 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 dark:text-slate-400">Cohort Focus Score</span>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">{avgFocusScore}%</h3>
            </div>
          </div>
        </div>

        {/* Toolbar & Search */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white self-start">Linked Student Cohort</h2>
          <div className="relative w-full sm:w-80">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 dark:text-slate-500">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              placeholder="Search by name, email, or college..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 dark:text-slate-200 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15 transition-all font-medium placeholder-slate-450 dark:placeholder-slate-550 shadow-sm"
            />
          </div>
        </div>

        {/* Student List Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : error ? (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-sm font-semibold flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="text-center py-16 px-6 glass-panel rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="p-4 rounded-full bg-slate-50 dark:bg-slate-900 text-slate-400 dark:text-slate-650 border border-slate-200 dark:border-slate-800 inline-block mb-4">
              <Users className="h-8 w-8" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-300">No Students Found</h3>
            <p className="text-xs text-slate-600 dark:text-slate-450 mt-1 max-w-sm mx-auto">
              {searchQuery ? 'No student matched your search query.' : 'There are no students linked to your mentor profile.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStudents.map((student) => {
              const focus = getStudentFocusScore(student);
              return (
                <div
                  key={student.studentId}
                  className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-brand-400 dark:hover:border-slate-700 hover:shadow-md transition-all duration-200 flex flex-col justify-between shadow-sm dark:shadow-none"
                >
                  <div>
                    {/* Student Info */}
                    <div className="flex justify-between items-start gap-3 mb-4">
                      <div>
                        <h4 className="text-base font-extrabold text-slate-900 dark:text-white">{student.name}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-405 mt-0.5">{student.email}</p>
                      </div>
                      <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 shrink-0">
                        {student.stream ? `${student.stream} (Yr ${student.year})` : 'Roster Pending'}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-405 line-clamp-1 mb-4">
                      College: {student.college || 'Not set'}
                    </p>

                    {/* Stats grid */}
                    <div className="grid grid-cols-3 gap-2 py-3 border-t border-b border-slate-100 dark:border-slate-800/60 mb-4 bg-slate-50/50 dark:bg-slate-950/20 rounded-xl px-2">
                      <div className="text-center">
                        <span className="text-[9px] text-slate-500 dark:text-slate-405 uppercase font-semibold">Sessions</span>
                        <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-0.5">{student.totalSessions}</p>
                      </div>
                      <div className="text-center">
                        <span className="text-[9px] text-slate-500 dark:text-slate-405 uppercase font-semibold">Streak</span>
                        <p className="text-sm font-bold text-brand-600 dark:text-brand-400 mt-0.5">{student.currentStreak}d</p>
                      </div>
                      <div className="text-center">
                        <span className="text-[9px] text-slate-500 dark:text-slate-405 uppercase font-semibold">Avg Und.</span>
                        <p className="text-sm font-bold text-teal-650 dark:text-teal-400 mt-0.5">{student.avgUnderstanding}/10</p>
                      </div>
                    </div>
                  </div>

                  {/* Footer & Actions */}
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-1.5">
                      <Activity className="h-3.5 w-3.5 text-slate-400" />
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">
                        Focus Est: <span className="text-slate-800 dark:text-white">{focus}%</span>
                      </span>
                    </div>

                    <Link
                      to={`/mentor/students/${student.studentId}`}
                      className="flex items-center gap-1 text-[11px] font-bold text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 transition-all"
                    >
                      View Journal
                      <ChevronRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
