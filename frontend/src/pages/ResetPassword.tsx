import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Mail, Key, Lock, ArrowRight, ArrowLeft } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export const ResetPassword: React.FC = () => {
  const { resetPassword } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const stateEmail = location.state?.email || '';

  const [email, setEmail] = useState(stateEmail);
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const tempErrors: Record<string, string> = {};
    if (!email.trim()) {
      tempErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      tempErrors.email = 'Invalid email address';
    }
    if (!otpCode.trim()) {
      tempErrors.otpCode = 'OTP code is required';
    } else if (otpCode.length !== 6) {
      tempErrors.otpCode = 'OTP must be exactly 6 characters';
    }
    if (!newPassword) {
      tempErrors.newPassword = 'New password is required';
    } else if (newPassword.length < 8) {
      tempErrors.newPassword = 'Password must be at least 8 characters';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!validate()) return;

    setLoading(true);
    try {
      await resetPassword(email, otpCode, newPassword);
      showToast('Password updated successfully! Redirecting to login...', 'success');
      setTimeout(() => {
        navigate('/login');
      }, 2500);
    } catch (err: any) {
      if (err.response?.data?.errors) {
        setErrors(err.response.data.errors);
      } else {
        const errorText = err.response?.data?.message || 'Failed to reset password. Please verify the code.';
        setErrorMsg(errorText);
        showToast(errorText, 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <div className="w-full max-w-md glass-panel p-6 sm:p-8 rounded-2xl shadow-xl relative overflow-hidden transition-all duration-300">
        
        {/* Background gradient flares */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-teal-500/10 rounded-full blur-3xl -z-10"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-brand-500/5 rounded-full blur-3xl -z-10"></div>

        <div className="flex flex-col items-center mb-8">
          <div className="p-3 rounded-2xl bg-teal-500/10 text-brand-605 dark:text-brand-400 border border-teal-500/20 mb-4">
            <BookOpen className="h-8 w-8 animate-pulse" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Set new password</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 text-center">
            Enter the OTP code received and choose a new password.
          </p>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-sm font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-350 mb-2">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 dark:text-slate-500">
                <Mail className="h-5 w-5" />
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@college.edu"
                className={`w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border ${
                  errors.email ? 'border-rose-500/50' : 'border-slate-205 dark:border-slate-800'
                } rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all duration-200 shadow-sm dark:shadow-none`}
              />
            </div>
            {errors.email && <p className="text-xs text-rose-550 dark:text-rose-400 mt-1.5">{errors.email}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-355 mb-2">
              OTP Code
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 dark:text-slate-500">
                <Key className="h-5 w-5" />
              </span>
              <input
                type="text"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.substring(0, 6))}
                placeholder="123456"
                className={`w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border ${
                  errors.otpCode ? 'border-rose-500/50' : 'border-slate-205 dark:border-slate-800'
                } rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 tracking-[0.25em] font-mono text-center transition-all duration-200 shadow-sm dark:shadow-none`}
              />
            </div>
            {errors.otpCode && <p className="text-xs text-rose-555 dark:text-rose-400 mt-1.5">{errors.otpCode}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-355 mb-2">
              New Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 dark:text-slate-500">
                <Lock className="h-5 w-5" />
              </span>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min. 8 characters"
                className={`w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border ${
                  errors.newPassword ? 'border-rose-500/50' : 'border-slate-205 dark:border-slate-800'
                } rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all duration-200 shadow-sm dark:shadow-none`}
              />
            </div>
            {errors.newPassword && <p className="text-xs text-rose-555 dark:text-rose-400 mt-1.5">{errors.newPassword}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl transition-all duration-200 shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
            ) : (
              <>
                Reset Password
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>

          <div className="text-center mt-6">
            <Link to="/login" className="inline-flex items-center gap-1.5 text-sm text-slate-550 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors">
              <ArrowLeft className="h-4 w-4" />
              Back to Sign In
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};
