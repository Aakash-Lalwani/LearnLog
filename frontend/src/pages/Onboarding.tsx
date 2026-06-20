import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { BookOpen, Building, Calendar, Cpu, ArrowRight, ArrowLeft, CheckCircle2, Star } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export const Onboarding: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [errorMsg, setErrorMsg] = useState('');

  // Step 1: Academic Details
  const [college, setCollege] = useState(user?.college || '');
  const [stream, setStream] = useState(user?.stream || '');
  const [year, setYear] = useState<number | ''>(user?.year || '');

  // Step 2: First Course
  const [courseName, setCourseName] = useState('');
  const [platform, setPlatform] = useState('');
  const [enrollmentReason, setEnrollmentReason] = useState('PASSION');
  const [reasonNote, setReasonNote] = useState('');
  const [initialConfidence, setInitialConfidence] = useState<number>(5);
  const [expectedOutcome, setExpectedOutcome] = useState('');
  const [semester, setSemester] = useState<number | ''>('');

  const validateStep1 = () => {
    const tempErrors: Record<string, string> = {};
    if (year !== '' && (year < 1 || year > 6)) {
      tempErrors.year = 'Year must be between 1 and 6';
    }
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!validateStep1()) return;

    setLoading(true);
    try {
      await updateProfile(user?.name || 'Student', year === '' ? null : year, stream, college);
      setStep(2);
    } catch (err: any) {
      const errorText = err.response?.data?.message || 'Failed to update academic profile.';
      setErrorMsg(errorText);
      showToast(errorText, 'error');
    } finally {
      setLoading(false);
    }
  };

  const validateStep2 = () => {
    const tempErrors: Record<string, string> = {};
    if (!courseName.trim()) tempErrors.courseName = 'Course name is required';
    if (!enrollmentReason) tempErrors.enrollmentReason = 'Enrollment reason is required';
    if (initialConfidence < 1 || initialConfidence > 10) tempErrors.initialConfidence = 'Confidence must be 1-10';
    if (semester !== '' && semester < 1) tempErrors.semester = 'Semester must be positive';
    
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!validateStep2()) return;

    setLoading(true);
    try {
      await api.post('/api/v1/courses', {
        name: courseName,
        platform: platform.trim() || undefined,
        enrollmentReason,
        reasonNote: reasonNote.trim() || undefined,
        initialConfidence,
        expectedOutcome: expectedOutcome.trim() || undefined,
        semester: semester === '' ? null : semester,
      });
      setStep(3);
    } catch (err: any) {
      if (err.response?.data?.errors) {
        setErrors(err.response.data.errors);
      } else {
        const errorText = err.response?.data?.message || 'Failed to create your first course.';
        setErrorMsg(errorText);
        showToast(errorText, 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = () => {
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <div className="w-full max-w-lg glass-panel p-6 sm:p-8 rounded-2xl shadow-xl relative overflow-hidden transition-all duration-300">
        
        {/* Background flares */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-teal-500/10 rounded-full blur-3xl -z-10"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-brand-500/5 rounded-full blur-3xl -z-10"></div>

        {/* Header and Progress Indicator */}
        <div className="flex flex-col items-center mb-8">
          <div className="p-3 rounded-2xl bg-teal-500/10 text-brand-605 dark:text-brand-400 border border-teal-500/20 mb-4">
            <BookOpen className="h-8 w-8 animate-pulse" />
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Onboarding Setup</h2>
          
          <div className="flex items-center gap-2 mt-4">
            <div className={`h-2 w-16 rounded-full transition-all duration-300 ${step >= 1 ? 'bg-brand-500' : 'bg-slate-200 dark:bg-slate-800'}`}></div>
            <div className={`h-2 w-16 rounded-full transition-all duration-300 ${step >= 2 ? 'bg-brand-500' : 'bg-slate-200 dark:bg-slate-800'}`}></div>
            <div className={`h-2 w-16 rounded-full transition-all duration-300 ${step >= 3 ? 'bg-brand-500' : 'bg-slate-200 dark:bg-slate-800'}`}></div>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-455 text-sm font-medium">
            {errorMsg}
          </div>
        )}

        {/* Step 1: Academic Profile */}
        {step === 1 && (
          <form onSubmit={handleStep1Submit} className="space-y-5">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Step 1: Academic Details</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Configure your college status to start tracking logs.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-605 dark:text-slate-350 mb-2">
                College / University
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 dark:text-slate-500">
                  <Building className="h-5 w-5" />
                </span>
                <input
                  type="text"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="e.g. Stanford University"
                  className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all duration-200 shadow-sm dark:shadow-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-605 dark:text-slate-350 mb-2">
                  Stream / Major
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 dark:text-slate-500">
                    <Cpu className="h-5 w-5" />
                  </span>
                  <input
                    type="text"
                    value={stream}
                    onChange={(e) => setStream(e.target.value)}
                    placeholder="e.g. Computer Science"
                    className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all duration-200 shadow-sm dark:shadow-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-605 dark:text-slate-350 mb-2">
                  Current Year
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 dark:text-slate-500">
                    <Calendar className="h-5 w-5" />
                  </span>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    value={year}
                    onChange={(e) => setYear(e.target.value === '' ? '' : parseInt(e.target.value))}
                    placeholder="e.g. 2"
                    className={`w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border ${
                      errors.year ? 'border-rose-500/50' : 'border-slate-200 dark:border-slate-800'
                    } rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all duration-200 shadow-sm dark:shadow-none`}
                  />
                </div>
                {errors.year && <p className="text-xs text-rose-555 dark:text-rose-455 mt-1.5">{errors.year}</p>}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl transition-all duration-200 shadow-lg shadow-teal-500/20 flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
              ) : (
                <>
                  Next Step
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Step 2: First Course */}
        {step === 2 && (
          <form onSubmit={handleStep2Submit} className="space-y-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Step 2: Add First Course</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Set up a course you are current enrolled in.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-605 dark:text-slate-350 mb-1.5">
                Course Name
              </label>
              <input
                type="text"
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                placeholder="e.g. Introduction to Algorithms"
                className={`w-full px-4 py-2.5 bg-white dark:bg-slate-900 border ${
                  errors.courseName ? 'border-rose-500/50' : 'border-slate-202 dark:border-slate-800'
                } rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all duration-200 shadow-sm dark:shadow-none`}
              />
              {errors.courseName && <p className="text-xs text-rose-555 dark:text-rose-455 mt-1">{errors.courseName}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-605 dark:text-slate-350 mb-1.5">
                  Platform / Site
                </label>
                <input
                  type="text"
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  placeholder="e.g. Coursera / College"
                  className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-202 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all duration-200 shadow-sm dark:shadow-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-605 dark:text-slate-350 mb-1.5">
                  Semester
                </label>
                <input
                  type="number"
                  min="1"
                  value={semester}
                  onChange={(e) => setSemester(e.target.value === '' ? '' : parseInt(e.target.value))}
                  placeholder="e.g. 3"
                  className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-202 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all duration-200 shadow-sm dark:shadow-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-605 dark:text-slate-350 mb-1.5">
                Reason for Enrollment
              </label>
              <select
                value={enrollmentReason}
                onChange={(e) => setEnrollmentReason(e.target.value)}
                className="w-full px-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-202 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all cursor-pointer shadow-sm dark:shadow-none"
              >
                <option value="PASSION">Passion / Genuine Interest</option>
                <option value="PEER">Peer Pressure / Recommendation</option>
                <option value="PLACEMENT">Placement / Job Prospects</option>
                <option value="CURIOSITY">Curiosity / Elective</option>
                <option value="FORCED">Forced / Mandatory Requirement</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-605 dark:text-slate-355 mb-1.5">
                Initial Confidence (1 - 10)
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

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-1/3 py-2.5 bg-white dark:bg-slate-900 border border-slate-202 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl transition-all duration-200 flex items-center justify-center gap-1.5 shadow-sm"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className="w-2/3 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl transition-all duration-200 shadow-lg shadow-teal-500/20 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                ) : (
                  <>
                    Add Course
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Success Confirmation */}
        {step === 3 && (
          <div className="text-center space-y-6">
            <div className="flex justify-center text-emerald-500 dark:text-teal-400 animate-bounce">
              <CheckCircle2 className="h-16 w-16" />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">You are all set!</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
                Your profile has been created, and your first course is ready. You can now start logging study sessions.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left shadow-sm dark:shadow-none">
              <div className="flex gap-2">
                <Star className="h-5 w-5 text-brand-500 dark:text-brand-400 shrink-0 mt-0.5" />
                <div>
                  <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200">Behavioral Pro-tip</h5>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                    Make sure to log sessions right after studying to capture how you felt—this is key to discovering why you study.
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={handleComplete}
              className="w-full py-3 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl transition-all duration-200 shadow-lg shadow-teal-500/20"
            >
              Go to Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
