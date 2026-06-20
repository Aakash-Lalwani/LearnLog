import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import api from '../api/axios';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from 'recharts';
import {
  BookOpen,
  Clock,
  Calendar,
  Plus,
  History,
  ArrowRight,
  Flame,
  Smile,
  Award,
  Sparkles,
  ChevronRight,
  Target
} from 'lucide-react';
import { CardSkeleton, StatsSkeleton } from '../components/SkeletonLoader';

interface DashboardStats {
  currentStreak: number;
  sessionsThisWeek: number;
  studyMinutesThisWeek: number;
  averageUnderstanding: number;
  focusScore: number;
  aiInsight: string;
  moodDistribution: Record<string, number>;
  dailyTrends: Array<{ day: string; minutes: number }>;
  timeSlots: Array<{ slot: string; minutes: number }>;
  courseSessions: Array<{ courseId: string; courseName: string; sessionCount: number }>;
  activeCoursesCount: number;
  completedCoursesCount: number;
}

interface RecentSession {
  id: string;
  courseName: string;
  topic: string;
  durationMins: number;
  mood: string;
  understanding: number;
  sessionDate: string;
}

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentSessions, setRecentSessions] = useState<RecentSession[]>([]);
  const [latestReport, setLatestReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const [statsRes, sessionsRes] = await Promise.all([
          api.get<DashboardStats>('/api/v1/users/me/dashboard'),
          api.get<any>('/api/v1/sessions?page=0&size=3')
        ]);

        const dashboardStats = statsRes.data;

        if (dashboardStats.activeCoursesCount === 0 && dashboardStats.completedCoursesCount === 0) {
          navigate('/onboarding', { replace: true });
          return;
        }

        setStats(dashboardStats);
        
        const sessionsList: RecentSession[] = sessionsRes.data.content || sessionsRes.data || [];
        setRecentSessions(sessionsList);

        try {
          const reportRes = await api.get('/api/v1/reports/latest');
          if (reportRes.status === 200 && reportRes.data) {
            setLatestReport(reportRes.data);
          }
        } catch (reportErr) {
          // No report generated yet
        }

      } catch (err: any) {
        setError('Failed to fetch dashboard statistics.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
          <div className="mb-8 p-6 rounded-2xl glass-panel relative overflow-hidden animate-pulse">
            <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-1/4 mb-2"></div>
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/2"></div>
          </div>

          <div className="flex flex-wrap gap-4 mb-8">
            <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl w-32 animate-pulse"></div>
            <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl w-32 animate-pulse"></div>
            <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl w-32 animate-pulse"></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatsSkeleton />
            <StatsSkeleton />
            <StatsSkeleton />
            <StatsSkeleton />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <CardSkeleton />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <CardSkeleton />
                <CardSkeleton />
              </div>
            </div>
            <div className="lg:col-span-1 space-y-8">
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
          <p className="text-rose-500 dark:text-rose-400 font-semibold mb-4">{error || 'An error occurred loading the dashboard.'}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-sm font-semibold shadow-sm"
          >
            Retry Loading
          </button>
        </div>
      </div>
    );
  }

  const moodPieData = Object.entries(stats.moodDistribution)
    .filter(([_, value]) => value > 0)
    .map(([key, value]) => ({
      name: key.replace('_', ' '),
      value: value
    }));

  const MOOD_COLORS: Record<string, string> = {
    'FOCUSED': '#14b8a6',
    'MOTIVATED': '#10b981',
    'DISTRACTED': '#f59e0b',
    'BURNT OUT': '#f43f5e'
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

  const courseBarData = stats.courseSessions
    .filter(c => c.sessionCount > 0)
    .map(c => ({
      name: c.courseName.length > 15 ? c.courseName.substring(0, 15) + '...' : c.courseName,
      sessions: c.sessionCount
    }));

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        
        {/* Welcome Header */}
        <div className="mb-8 p-6 rounded-2xl glass-panel relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/5 rounded-full blur-3xl -z-10"></div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold text-brand-600 dark:text-brand-400 uppercase tracking-widest">Analytics Dashboard</span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
                Study Journal Insights
              </h1>
              <p className="text-sm text-slate-650 dark:text-slate-400 mt-1.5 italic">
                Track behavioral patterns, check streaks, and review dynamic learning outcomes.
              </p>
            </div>
            
            <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm shrink-0">
              <Calendar className="h-4.5 w-4.5 text-brand-500 dark:text-brand-400" />
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
              </span>
            </div>
          </div>
        </div>

        {/* Shortcuts Toolbar */}
        <div className="flex flex-wrap gap-4 mb-8">
          <Link
            to="/sessions/new"
            className="flex items-center gap-2 px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl transition-all duration-200 shadow-lg shadow-teal-500/10 hover:shadow-teal-500/20 text-xs"
          >
            <Plus className="h-4 w-4" />
            Log Study Session
          </Link>
          <Link
            to="/courses/new"
            className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-800 dark:text-slate-250 font-bold rounded-xl transition-all duration-200 text-xs"
          >
            <Plus className="h-4 w-4" />
            Add Course
          </Link>
          <Link
            to="/goals"
            className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-800 dark:text-slate-250 font-bold rounded-xl transition-all duration-200 text-xs"
          >
            <Target className="h-4 w-4 text-brand-500 dark:text-brand-400" />
            Weekly Goals
          </Link>
          <Link
            to="/courses"
            className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-850 dark:text-slate-200 font-bold rounded-xl transition-all duration-200 text-xs sm:ml-auto"
          >
            <BookOpen className="h-4 w-4 text-brand-500 dark:text-brand-400" />
            My Courses ({stats.activeCoursesCount + stats.completedCoursesCount})
          </Link>
        </div>

        {/* KPIs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Focus Score */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none flex flex-col justify-between h-32 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/5 rounded-full blur-xl -z-10"></div>
            <div className="flex justify-between items-start">
              <div className="p-2 rounded-xl bg-teal-500/10 text-brand-650 dark:text-brand-400 border border-teal-500/20">
                <Award className="h-5 w-5" />
              </div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 dark:text-slate-400">Focus Score</span>
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white">{stats.focusScore}%</h3>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Based on streak & mood flow</p>
            </div>
          </div>

          {/* Current Streak */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none flex flex-col justify-between h-32 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl -z-10"></div>
            <div className="flex justify-between items-start">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                <Flame className="h-5 w-5" />
              </div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 dark:text-slate-400">Study Streak</span>
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                {stats.currentStreak} {stats.currentStreak === 1 ? 'Day' : 'Days'}
              </h3>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Consecutive study days</p>
            </div>
          </div>

          {/* Weekly Minutes */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none flex flex-col justify-between h-32 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-xl -z-10"></div>
            <div className="flex justify-between items-start">
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                <Clock className="h-5 w-5" />
              </div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 dark:text-slate-400">Weekly Study</span>
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                {stats.studyMinutesThisWeek} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">mins</span>
              </h3>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Logged over last 7 days</p>
            </div>
          </div>

          {/* Average Understanding */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none flex flex-col justify-between h-32 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl -z-10"></div>
            <div className="flex justify-between items-start">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <Smile className="h-5 w-5" />
              </div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 dark:text-slate-400">Avg Understanding</span>
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white">{stats.averageUnderstanding}/10</h3>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Comprehension self-rating</p>
            </div>
          </div>
        </div>

        {/* Dashboard Panels Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Charts Left Column (2/3 width) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Trend Chart */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none">
              <div className="mb-4">
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider">Weekly Study Trend</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Minutes spent studying daily</p>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.dailyTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorMinutes" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#e2e8f0'} vertical={false} />
                    <XAxis dataKey="day" stroke={isDark ? '#64748b' : '#94a3b8'} fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke={isDark ? '#64748b' : '#94a3b8'} fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={isDark ? { backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px', color: '#f8fafc' } : { backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', fontSize: '12px', color: '#0f172a' }}
                      labelClassName="font-semibold text-slate-700 dark:text-slate-300"
                    />
                    <Area type="monotone" dataKey="minutes" name="Study Minutes" stroke="#14b8a6" strokeWidth={2} fillOpacity={1} fill="url(#colorMinutes)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Course breakdown & Recent logs split */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              
              {/* Course Session Counts */}
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none flex flex-col">
                <div className="mb-4">
                  <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider">Course Coverage</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Total session logs by course</p>
                </div>

                <div className="h-48 flex-1 flex items-center justify-center">
                  {courseBarData.length === 0 ? (
                    <div className="text-center py-6 text-xs text-slate-500 dark:text-slate-400">
                      <BookOpen className="h-6 w-6 mx-auto mb-2 text-slate-300 dark:text-slate-700" />
                      No session logs mapped yet.
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={courseBarData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#e2e8f0'} vertical={false} />
                        <XAxis dataKey="name" stroke={isDark ? '#64748b' : '#94a3b8'} fontSize={9} tickLine={false} axisLine={false} />
                        <YAxis stroke={isDark ? '#64748b' : '#94a3b8'} fontSize={9} tickLine={false} axisLine={false} />
                        <Tooltip
                          contentStyle={isDark ? { backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '11px', color: '#f8fafc' } : { backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', fontSize: '11px', color: '#0f172a' }}
                        />
                        <Bar dataKey="sessions" name="Sessions" fill="#14b8a6" radius={[4, 4, 0, 0]} maxBarSize={30} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* Recent reflection items */}
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider">Recent Reflections</h3>
                    <Link to="/sessions" className="p-1 rounded text-brand-600 dark:text-brand-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                      <ChevronRight className="h-4.5 w-4.5" />
                    </Link>
                  </div>

                  {recentSessions.length === 0 ? (
                    <div className="text-center py-10">
                      <History className="h-7 w-7 text-slate-300 dark:text-slate-700 mx-auto mb-2" />
                      <p className="text-xs text-slate-500 dark:text-slate-400">No recent study sessions logged.</p>
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {recentSessions.map((session) => (
                        <div key={session.id} className="p-3 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 rounded-xl">
                          <div className="flex justify-between items-start gap-1">
                            <span className="text-[9px] font-bold text-brand-650 dark:text-brand-400 uppercase tracking-wider block truncate max-w-[120px]">
                              {session.courseName}
                            </span>
                            <span className="text-[9px] text-slate-500 dark:text-slate-400 shrink-0">
                              {new Date(session.sessionDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1 line-clamp-1">{session.topic}</h4>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-[9px] text-slate-500 dark:text-slate-400">{session.durationMins}m</span>
                            <span className="text-slate-300 dark:text-slate-700 text-[9px]">•</span>
                            <span className="text-[9px] font-medium text-slate-700 dark:text-slate-300">{getMoodIcon(session.mood)} {session.mood}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

            </div>

          </div>

          {/* Right Column (1/3 width) */}
          <div className="lg:col-span-1 space-y-8">
            
            {/* AI Behavioral Insights Summary Card */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/5 rounded-full blur-xl -z-10"></div>
              <div className="flex items-center gap-2 mb-4">
                <div className="p-1.5 rounded-lg bg-teal-500/10 text-brand-600 dark:text-brand-400 border border-teal-500/20">
                  <Sparkles className="h-4.5 w-4.5" />
                </div>
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider">Behavior Coach</h3>
              </div>
              
              {latestReport ? (
                <div className="space-y-4">
                  {/* Scores overview */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="p-2 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-850 text-center">
                      <span className="text-[8px] text-slate-500 dark:text-slate-400 block uppercase tracking-wider font-bold">Focus</span>
                      <span className="text-xs font-bold text-brand-600 dark:text-brand-400 mt-1 block">{latestReport.focusScore}%</span>
                    </div>
                    <div className="p-2 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-855 text-center">
                      <span className="text-[8px] text-slate-500 dark:text-slate-400 block uppercase tracking-wider font-bold">Discipline</span>
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-1 block">{latestReport.disciplineScore}%</span>
                    </div>
                    <div className="p-2 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-855 text-center">
                      <span className="text-[8px] text-slate-500 dark:text-slate-400 block uppercase tracking-wider font-bold">Burnout</span>
                      <span className={`text-[9px] font-bold mt-1 block uppercase ${
                        latestReport.burnoutRisk === 'High' ? 'text-rose-600 dark:text-rose-400' :
                        latestReport.burnoutRisk === 'Medium' ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'
                      }`}>{latestReport.burnoutRisk}</span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850">
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                      {latestReport.insightsJson?.insightOfTheWeek}
                    </p>
                  </div>

                  <Link
                    to="/reports"
                    className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:text-brand-500 dark:hover:text-brand-300 flex items-center gap-1 mt-1 transition-colors"
                  >
                    View diagnostic details
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    No weekly behavioral diagnostic report generated. Run an analysis to check avoidances and burnout risks.
                  </p>
                  <Link
                    to="/reports"
                    className="inline-flex items-center gap-1 px-3.5 py-2 bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20 hover:bg-brand-500/20 text-xs font-bold rounded-xl transition-all"
                  >
                    Analyze Behavior
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>

            {/* Mood breakdown pie chart */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none">
              <div className="mb-4">
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider">Mood Distribution</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Breakdown of study emotional states</p>
              </div>

              <div className="h-48 flex justify-center items-center">
                {moodPieData.length === 0 ? (
                  <div className="text-center text-xs text-slate-500 dark:text-slate-400">
                    <Smile className="h-6 w-6 mx-auto mb-2 text-slate-300 dark:text-slate-700" />
                    Log study sessions to view moods.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={moodPieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {moodPieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={MOOD_COLORS[entry.name.toUpperCase()] || '#64748b'} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={isDark ? { backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '11px', color: '#f8fafc' } : { backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', fontSize: '11px', color: '#0f172a' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>

              {moodPieData.length > 0 && (
                <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/60">
                  {moodPieData.map((entry) => (
                    <div key={entry.name} className="flex items-center gap-1.5 text-xs text-slate-650 dark:text-slate-400">
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: MOOD_COLORS[entry.name.toUpperCase()] || '#64748b' }}
                      ></span>
                      <span className="truncate">{entry.name} ({entry.value})</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Course Summary counts read-only */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none">
              <h3 className="text-xs font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider mb-4">Academic Status</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-850">
                  <span className="text-[10px] text-slate-550 dark:text-slate-400 block uppercase font-bold tracking-wider">Active</span>
                  <span className="text-xl font-bold text-brand-600 dark:text-brand-400 mt-1 block">{stats.activeCoursesCount}</span>
                  <span className="text-[9px] text-slate-500 dark:text-slate-450 block mt-0.5">Enrolled courses</span>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-850">
                  <span className="text-[10px] text-slate-550 dark:text-slate-400 block uppercase font-bold tracking-wider">Completed</span>
                  <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 block">{stats.completedCoursesCount}</span>
                  <span className="text-[9px] text-slate-500 dark:text-slate-450 block mt-0.5">Completed courses</span>
                </div>
              </div>
            </div>

          </div>

        </div>

      </main>
    </div>
  );
};
