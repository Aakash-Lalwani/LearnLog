import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Navbar } from '../components/Navbar';
import {
  Sparkles,
  Award,
  Flame,
  AlertTriangle,
  ShieldAlert,
  TrendingUp,
  TrendingDown,
  Minus,
  CheckCircle,
  Calendar,
  Activity,
  Lightbulb
} from 'lucide-react';
import { CardSkeleton, StatsSkeleton } from '../components/SkeletonLoader';
import { useToast } from '../context/ToastContext';

interface AiReport {
  id: string;
  reportType: string;
  weekStart: string;
  focusScore: number;
  disciplineScore: number;
  burnoutRisk: 'Low' | 'Medium' | 'High';
  bestTimeSlot: string;
  mostAvoided: string;
  insightsJson: {
    trendInUnderstanding: 'Upward' | 'Stable' | 'Downward';
    moodPatternSummary: string;
    recommendations: string[];
    insightOfTheWeek: string;
  };
  generatedAt: string;
}

export const AiReports: React.FC = () => {
  const [reports, setReports] = useState<AiReport[]>([]);
  const [activeReport, setActiveReport] = useState<AiReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const { showToast } = useToast();

  const fetchReports = async (selectLatest = true) => {
    try {
      const response = await api.get<AiReport[]>('/api/v1/reports');
      setReports(response.data);
      if (response.data.length > 0 && selectLatest) {
        setActiveReport(response.data[0]);
      }
    } catch (err: any) {
      setErrorMsg('Failed to load behavioral reports.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    setErrorMsg('');
    try {
      const response = await api.post<AiReport>('/api/v1/reports/generate');
      showToast('Report generated successfully! Insights updated.', 'success');
      setReports((prev) => [response.data, ...prev]);
      setActiveReport(response.data);
    } catch (err: any) {
      const errorMsgText = err.response?.data?.message || 'AI service is currently offline. Please run the Python FastAPI service first.';
      setErrorMsg(errorMsgText);
      showToast(errorMsgText, 'error');
    } finally {
      setGenerating(false);
    }
  };

  const getBurnoutColor = (risk: string) => {
    switch (risk) {
      case 'High': return 'text-rose-600 bg-rose-500/10 border-rose-500/20 dark:text-rose-450';
      case 'Medium': return 'text-amber-600 bg-amber-500/10 border-amber-500/20 dark:text-amber-450';
      default: return 'text-emerald-600 bg-emerald-500/10 border-emerald-500/20 dark:text-emerald-450';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'Upward':
        return <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />;
      case 'Downward':
        return <TrendingDown className="h-4 w-4 text-rose-600 dark:text-rose-400" />;
      default:
        return <Minus className="h-4 w-4 text-slate-400" />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">AI Behavioral Coach</h1>
            <p className="text-sm text-slate-605 dark:text-slate-400 mt-1">Diagnose learning patterns, avoidances, and burnout risks.</p>
          </div>
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-brand-500 hover:bg-brand-600 disabled:bg-slate-205 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold rounded-xl transition-all duration-200 shadow-md shadow-teal-500/10 hover:shadow-teal-500/20 text-xs shrink-0"
          >
            {generating ? (
              <>
                <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                Analyzing data...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Diagnostic Report
              </>
            )}
          </button>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-sm font-medium">
            {errorMsg}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-1">
              <CardSkeleton />
            </div>
            <div className="lg:col-span-3 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatsSkeleton />
                <StatsSkeleton />
                <StatsSkeleton />
              </div>
              <CardSkeleton />
              <CardSkeleton />
            </div>
          </div>
        ) : reports.length === 0 ? (
          <div className="text-center py-20 px-4 rounded-2xl bg-white dark:bg-slate-900/30 border border-slate-200 dark:border-slate-800 max-w-md mx-auto mt-6 shadow-sm">
            <div className="flex justify-center text-slate-400 dark:text-slate-600 mb-4 animate-pulse">
              <ShieldAlert className="h-12 w-12" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">No reports generated</h3>
            <p className="text-sm text-slate-650 dark:text-slate-400 mt-1.5 leading-relaxed">
              Log study sessions first, then trigger the AI behavior analysis to get cognitive diagnostic reports.
            </p>
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-lg text-xs transition-all shadow-md shadow-teal-500/10 hover:shadow-teal-500/20"
            >
              <Sparkles className="h-4 w-4" />
              Generate First Report
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            
            {/* Sidebar: Historical Reports List */}
            <div className="lg:col-span-1 space-y-4">
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none">
                <h3 className="text-xs font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider mb-4">Report Archive</h3>
                <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                  {reports.map((rep) => {
                    const formattedDate = new Date(rep.weekStart).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                    const isActive = activeReport?.id === rep.id;
                    return (
                      <button
                        key={rep.id}
                        onClick={() => setActiveReport(rep)}
                        className={`w-full p-3.5 rounded-xl border text-left transition-all flex items-center justify-between ${
                          isActive
                            ? 'bg-brand-500/10 border-brand-500/30 text-brand-650 dark:text-white font-bold'
                            : 'bg-white dark:bg-slate-950/40 border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-900/60 hover:border-slate-300 dark:hover:border-slate-800 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <span className="text-[10px] text-slate-500 dark:text-slate-405 font-bold uppercase tracking-wider block">Weekly Diagnostics</span>
                          <span className="text-xs block">Week of {formattedDate}</span>
                        </div>
                        <ChevronRightIcon isActive={isActive} />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Active Report Analysis Panel */}
            {activeReport && (
              <div className="lg:col-span-3 space-y-8">
                
                {/* Active Report Title Banner */}
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-brand-600 dark:text-brand-400" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Weekly Report</h4>
                      <p className="text-xs text-slate-505 dark:text-slate-405 mt-0.5">
                        Week starting Monday, {new Date(activeReport.weekStart).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono hidden sm:inline">ID: {activeReport.id.substring(0, 8)}...</span>
                </div>

                {/* Score Indicators Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Focus Score */}
                  <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-550 dark:text-slate-400 font-bold uppercase tracking-wider">Focus Rating</span>
                      <Award className="h-5 w-5 text-brand-500 dark:text-brand-400" />
                    </div>
                    <div>
                      <h3 className="text-3xl font-black text-slate-900 dark:text-white">{activeReport.focusScore}%</h3>
                      <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden mt-2 border border-slate-200 dark:border-slate-850">
                        <div className="h-full bg-brand-500" style={{ width: `${activeReport.focusScore}%` }}></div>
                      </div>
                    </div>
                  </div>

                  {/* Discipline Score */}
                  <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-555 dark:text-slate-400 font-bold uppercase tracking-wider">Discipline Rating</span>
                      <Flame className="h-5 w-5 text-emerald-500 dark:text-emerald-400" />
                    </div>
                    <div>
                      <h3 className="text-3xl font-black text-slate-900 dark:text-white">{activeReport.disciplineScore}%</h3>
                      <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden mt-2 border border-slate-200 dark:border-slate-850">
                        <div className="h-full bg-emerald-500" style={{ width: `${activeReport.disciplineScore}%` }}></div>
                      </div>
                    </div>
                  </div>

                  {/* Burnout Risk */}
                  <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-555 dark:text-slate-400 font-bold uppercase tracking-wider">Burnout Risk</span>
                      <AlertTriangle className="h-5 w-5 text-rose-500 dark:text-rose-400" />
                    </div>
                    <div>
                      <span className={`inline-block px-3 py-1 text-sm font-black rounded-lg border uppercase tracking-wider ${getBurnoutColor(activeReport.burnoutRisk)}`}>
                        {activeReport.burnoutRisk} RISK
                      </span>
                      <p className="text-[10px] text-slate-500 dark:text-slate-405 mt-2">Evaluates decline trends</p>
                    </div>
                  </div>

                </div>

                {/* Behavioral Details Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Avoided Course */}
                  <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none">
                    <span className="text-[10px] text-slate-500 dark:text-slate-405 block uppercase font-bold tracking-wider mb-1">Most Avoided Course</span>
                    <span className="text-sm font-bold text-rose-600 dark:text-rose-400 block">{activeReport.mostAvoided}</span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-405 block mt-1">Active course with lowest logging frequency</span>
                  </div>

                  {/* Best Slot */}
                  <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none">
                    <span className="text-[10px] text-slate-500 dark:text-slate-405 block uppercase font-bold tracking-wider mb-1">Optimal Study Window</span>
                    <span className="text-sm font-bold text-brand-600 dark:text-brand-400 block uppercase">{activeReport.bestTimeSlot} SLOT</span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-405 block mt-1">Associated with peak comprehension grades</span>
                  </div>
                </div>

                {/* Analytical Insights Row */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                  
                  {/* Left block: Insight of the Week (3/5) */}
                  <div className="md:col-span-3 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none flex flex-col justify-between">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        <div className="p-1 rounded bg-teal-500/10 text-brand-650 dark:text-brand-400 border border-teal-500/20">
                          <Lightbulb className="h-4.5 w-4.5" />
                        </div>
                        <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Insight of the Week</h4>
                      </div>
                      
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 border-l-brand-500 border-l-4">
                        <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-semibold">
                          "{activeReport.insightsJson?.insightOfTheWeek}"
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/60">
                      <div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-405 block uppercase font-bold tracking-wider">Comprehension Trend</span>
                        <div className="flex items-center gap-1.5 mt-1">
                          {getTrendIcon(activeReport.insightsJson?.trendInUnderstanding)}
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{activeReport.insightsJson?.trendInUnderstanding}</span>
                        </div>
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-455 block uppercase font-bold tracking-wider">Mood Distribution</span>
                        <div className="flex items-center gap-1.5 mt-1">
                          <Activity className="h-4 w-4 text-brand-500 dark:text-brand-400" />
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[120px]">{activeReport.insightsJson?.moodPatternSummary.split('.')[0]}.</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right block: Actionable Recommendations (2/5) */}
                  <div className="md:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="p-1 rounded bg-teal-500/10 text-brand-650 dark:text-brand-400 border border-teal-500/20">
                        <CheckCircle className="h-4.5 w-4.5" />
                      </div>
                      <h4 className="text-xs font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider">Coaching Advice</h4>
                    </div>

                    <div className="space-y-3">
                      {activeReport.insightsJson?.recommendations.map((rec, index) => (
                        <div key={index} className="flex gap-2 p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-250 dark:border-slate-850 text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed">
                          <span className="text-brand-600 dark:text-brand-400 shrink-0 select-none font-bold">{index + 1}.</span>
                          <span>{rec}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>
            )}

          </div>
        )}

      </main>
    </div>
  );
};

const ChevronRightIcon: React.FC<{ isActive: boolean }> = ({ isActive }) => (
  <svg
    className={`h-4 w-4 transform transition-transform duration-200 ${isActive ? 'rotate-90 text-brand-500 dark:text-brand-400' : 'text-slate-400 dark:text-slate-600'}`}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
  </svg>
);
