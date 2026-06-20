import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { Navbar } from '../components/Navbar';
import { ArrowLeft, Save } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export const AddCourse: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [platform, setPlatform] = useState('');
  const [enrollmentReason, setEnrollmentReason] = useState('PASSION');
  const [reasonNote, setReasonNote] = useState('');
  const [initialConfidence, setInitialConfidence] = useState<number>(5);
  const [expectedOutcome, setExpectedOutcome] = useState('');
  const [semester, setSemester] = useState<number | ''>('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const tempErrors: Record<string, string> = {};
    if (!name.trim()) tempErrors.name = 'Course name is required';
    if (!enrollmentReason) tempErrors.enrollmentReason = 'Enrollment reason is required';
    if (initialConfidence < 1 || initialConfidence > 10) tempErrors.initialConfidence = 'Confidence must be 1-10';
    if (semester !== '' && semester < 1) tempErrors.semester = 'Semester must be positive';
    
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!validate()) return;

    setLoading(true);
    try {
      await api.post('/api/v1/courses', {
        name,
        platform: platform.trim() || undefined,
        enrollmentReason,
        reasonNote: reasonNote.trim() || undefined,
        initialConfidence,
        expectedOutcome: expectedOutcome.trim() || undefined,
        semester: semester === '' ? null : semester,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
      showToast('Course added successfully!', 'success');
      navigate('/courses');
    } catch (err: any) {
      if (err.response?.data?.errors) {
        setErrors(err.response.data.errors);
      } else {
        const errorText = err.response?.data?.message || 'Failed to add course.';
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
          <Link to="/courses" className="p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-900 transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Add New Course</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Define your enrollment parameters.</p>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-450 text-sm font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-350 mb-2">
              Course Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Introduction to Artificial Intelligence"
              className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border ${
                errors.name ? 'border-rose-500/50' : 'border-slate-202 dark:border-slate-800'
              } rounded-xl text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all`}
            />
            {errors.name && <p className="text-xs text-rose-555 dark:text-rose-400 mt-1">{errors.name}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-350 mb-2">
                Platform / University
              </label>
              <input
                type="text"
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                placeholder="e.g. Stanford / Coursera"
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-202 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-355 mb-2">
                Semester / Term
              </label>
              <input
                type="number"
                min="1"
                value={semester}
                onChange={(e) => setSemester(e.target.value === '' ? '' : parseInt(e.target.value))}
                placeholder="e.g. 1"
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-202 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-605 dark:text-slate-355 mb-2">
              Reason for Enrollment *
            </label>
            <select
              value={enrollmentReason}
              onChange={(e) => setEnrollmentReason(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-202 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-200 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all cursor-pointer"
            >
              <option value="PASSION">Passion / Genuine Interest</option>
              <option value="PEER">Peer Pressure / Recommendation</option>
              <option value="PLACEMENT">Placement / Career Goal</option>
              <option value="CURIOSITY">Curiosity / Elective</option>
              <option value="FORCED">Forced / Mandatory Requirement</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-605 dark:text-slate-355 mb-2">
              Reason Details / Notes
            </label>
            <textarea
              value={reasonNote}
              onChange={(e) => setReasonNote(e.target.value)}
              placeholder="Why did you pick this course? Be honest."
              rows={3}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-202 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-605 dark:text-slate-355 mb-2">
              Initial Confidence Level (1 - 10)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="1"
                max="10"
                value={initialConfidence}
                onChange={(e) => setInitialConfidence(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500"
              />
              <span className="text-sm font-bold text-brand-600 dark:text-brand-400 w-8 text-right">{initialConfidence}/10</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-605 dark:text-slate-355 mb-2">
              Expected Outcome / Goal
            </label>
            <textarea
              value={expectedOutcome}
              onChange={(e) => setExpectedOutcome(e.target.value)}
              placeholder="What do you hope to get out of this course?"
              rows={2}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-202 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-605 dark:text-slate-355 mb-2">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-202 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-200 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-605 dark:text-slate-355 mb-2">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-202 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-200 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-505/20 transition-all"
              />
            </div>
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
                  Save Course
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};
