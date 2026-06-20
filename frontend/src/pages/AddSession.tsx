import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { Navbar } from '../components/Navbar';
import { ArrowLeft, Clock, Save, Info } from 'lucide-react';
import { useToast } from '../context/ToastContext';

interface CourseOption {
  id: string;
  name: string;
}

export const AddSession: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlCourseId = searchParams.get('courseId') || '';
  const { showToast } = useToast();

  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);

  // Form states
  const [courseId, setCourseId] = useState(urlCourseId);
  const [topic, setTopic] = useState('');
  const [durationMins, setDurationMins] = useState<number | ''>('');
  const [mood, setMood] = useState('FOCUSED');
  const [understanding, setUnderstanding] = useState<number>(5);
  const [notes, setNotes] = useState('');
  
  // Set defaults for session Date and Time
  const today = new Date().toISOString().split('T')[0];
  const nowTime = new Date().toLocaleTimeString('en-US', { hour12: false }).substring(0, 5);
  const [sessionDate, setSessionDate] = useState(today);
  const [sessionTime, setSessionTime] = useState(nowTime);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await api.get<any[]>('/api/v1/courses');
        const options = response.data.map((c) => ({ id: c.id, name: c.name }));
        setCourses(options);
        
        if (!urlCourseId && options.length > 0) {
          setCourseId(options[0].id);
        }
      } catch (err: any) {
        setErrorMsg('Failed to load courses for selection list.');
      } finally {
        setLoadingCourses(false);
      }
    };

    fetchCourses();
  }, [urlCourseId]);

  const validate = () => {
    const tempErrors: Record<string, string> = {};
    if (!courseId) tempErrors.courseId = 'Please select a course';
    if (!topic.trim()) tempErrors.topic = 'Topic is required';
    if (!durationMins) {
      tempErrors.durationMins = 'Duration is required';
    } else if (durationMins <= 0) {
      tempErrors.durationMins = 'Duration must be greater than 0';
    }
    if (!mood) tempErrors.mood = 'Mood is required';
    if (understanding < 1 || understanding > 10) tempErrors.understanding = 'Understanding must be 1-10';
    if (!sessionDate) tempErrors.sessionDate = 'Session date is required';

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!validate()) return;

    setLoading(true);
    try {
      await api.post('/api/v1/sessions', {
        courseId,
        topic: topic.trim(),
        durationMins,
        mood,
        understanding,
        notes: notes.trim() || undefined,
        sessionDate,
        sessionTime: sessionTime || undefined,
      });
      showToast('Study session logged successfully!', 'success');
      if (urlCourseId) {
        navigate(`/courses/${urlCourseId}`);
      } else {
        navigate('/sessions');
      }
    } catch (err: any) {
      if (err.response?.data?.errors) {
        setErrors(err.response.data.errors);
      } else {
        const errorText = err.response?.data?.message || 'Failed to log study session.';
        setErrorMsg(errorText);
        showToast(errorText, 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6 flex items-center gap-2">
          <Link
            to={urlCourseId ? `/courses/${urlCourseId}` : '/'}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-805 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-900 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Log Study Session</h1>
            <p className="text-sm text-slate-605 dark:text-slate-400 mt-0.5">Record details about your recent study block.</p>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-450 text-sm font-medium">
            {errorMsg}
          </div>
        )}

        {loadingCourses ? (
          <div className="p-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none animate-pulse">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-500 border-t-transparent mx-auto"></div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">Loading course options...</p>
          </div>
        ) : courses.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none">
            <Info className="h-8 w-8 text-brand-605 dark:text-brand-400 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">No courses available</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">You must create at least one course before logging sessions.</p>
            <Link
              to="/courses/new"
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-lg text-xs transition-all shadow-md"
            >
              Create Course
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-350 mb-2">
                Course *
              </label>
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className={`w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border ${
                  errors.courseId ? 'border-rose-500/50' : 'border-slate-202 dark:border-slate-800'
                } rounded-xl text-slate-900 dark:text-slate-200 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all cursor-pointer`}
              >
                {courses.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.name}
                  </option>
                ))}
              </select>
              {errors.courseId && <p className="text-xs text-rose-555 dark:text-rose-455 mt-1">{errors.courseId}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-605 dark:text-slate-350 mb-2">
                Study Topic *
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Chapter 4: Dynamic Programming & Memoization"
                className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border ${
                  errors.topic ? 'border-rose-500/50' : 'border-slate-202 dark:border-slate-800'
                } rounded-xl text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all`}
              />
              {errors.topic && <p className="text-xs text-rose-555 dark:text-rose-455 mt-1">{errors.topic}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-605 dark:text-slate-350 mb-2">
                  Duration (Minutes) *
                </label>
                <input
                  type="number"
                  min="1"
                  value={durationMins}
                  onChange={(e) => setDurationMins(e.target.value === '' ? '' : parseInt(e.target.value))}
                  placeholder="e.g. 60"
                  className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border ${
                    errors.durationMins ? 'border-rose-500/50' : 'border-slate-202 dark:border-slate-800'
                  } rounded-xl text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all`}
                />
                {errors.durationMins && <p className="text-xs text-rose-555 dark:text-rose-455 mt-1">{errors.durationMins}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-605 dark:text-slate-350 mb-2">
                  Session Mood *
                </label>
                <select
                  value={mood}
                  onChange={(e) => setMood(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-955 border border-slate-202 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-200 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all cursor-pointer"
                >
                  <option value="FOCUSED">🎯 Focused & In-flow</option>
                  <option value="DISTRACTED">📱 Distracted / Interrupted</option>
                  <option value="BURNT_OUT">🔋 Burnt Out / Fatigued</option>
                  <option value="MOTIVATED">⚡ Motivated & Energized</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-605 dark:text-slate-355 mb-2">
                Understanding Level (1 - 10)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={understanding}
                  onChange={(e) => setUnderstanding(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500"
                />
                <span className="text-sm font-bold text-brand-600 dark:text-brand-400 w-8 text-right">{understanding}/10</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-605 dark:text-slate-355 mb-2">
                  Session Date *
                </label>
                <input
                  type="date"
                  value={sessionDate}
                  onChange={(e) => setSessionDate(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-202 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-200 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-605 dark:text-slate-355 mb-2">
                  Session Time
                </label>
                <input
                  type="time"
                  value={sessionTime}
                  onChange={(e) => setSessionTime(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-202 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-200 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-605 dark:text-slate-355 mb-2">
                Journal Notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="What went well? What obstacles did you hit? Add any custom reflections."
                rows={3}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-202 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl transition-all duration-200 shadow-lg shadow-teal-500/10 hover:shadow-teal-500/20 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                ) : (
                  <>
                    <Save className="h-4.5 w-4.5" />
                    Log Study Session
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
};
