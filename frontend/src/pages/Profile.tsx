import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import { User as UserIcon, Building, Cpu, Calendar, Save } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export const Profile: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [college, setCollege] = useState(user?.college || '');
  const [stream, setStream] = useState(user?.stream || '');
  const [year, setYear] = useState<number | ''>(user?.year || '');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const tempErrors: Record<string, string> = {};
    if (!name.trim()) tempErrors.name = 'Name is required';
    if (year !== '' && (year < 1 || year > 6)) {
      tempErrors.year = 'Year must be between 1 and 6';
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
      await updateProfile(
        name,
        year === '' ? null : year,
        stream,
        college
      );
      showToast('Profile updated successfully!', 'success');
    } catch (err: any) {
      if (err.response?.data?.errors) {
        setErrors(err.response.data.errors);
      } else {
        const errorText = err.response?.data?.message || 'Failed to update profile.';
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

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Profile Settings</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Manage your academic and login identity</p>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-450 text-sm font-medium">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6">
          {/* Identity details (Read-only) */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none">
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider mb-4">Account Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="text-xs text-slate-500 dark:text-slate-450 block">Email Address</span>
                <span className="text-sm font-medium text-slate-850 dark:text-slate-300">{user?.email}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 dark:text-slate-450 block">UUID Identifier</span>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400">{user?.id}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 dark:text-slate-450 block">Account Level</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-teal-500/10 text-brand-650 dark:text-brand-400 border border-teal-500/20 inline-block uppercase mt-1">
                  {user?.plan} PLAN
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500 dark:text-slate-450 block">Role Class</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-105 dark:bg-slate-800 text-slate-650 dark:text-slate-300 border border-slate-200 dark:border-slate-700 inline-block uppercase mt-1">
                  {user?.role}
                </span>
              </div>
            </div>
          </div>

          {/* Editable academic fields */}
          <form onSubmit={handleSubmit} className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none space-y-5">
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-355 uppercase tracking-wider mb-2">Academic Profile</h3>
            
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">Full Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 dark:text-slate-500">
                  <UserIcon className="h-4.5 w-4.5" />
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border ${
                    errors.name ? 'border-rose-500/50' : 'border-slate-200 dark:border-slate-800'
                  } rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all shadow-sm dark:shadow-none`}
                />
              </div>
              {errors.name && <p className="text-xs text-rose-555 dark:text-rose-400 mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-605 dark:text-slate-400 mb-2">College / University</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 dark:text-slate-500">
                  <Building className="h-4.5 w-4.5" />
                </span>
                <input
                  type="text"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="Unspecified"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all shadow-sm dark:shadow-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-605 dark:text-slate-400 mb-2">Stream / Major</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 dark:text-slate-500">
                    <Cpu className="h-4.5 w-4.5" />
                  </span>
                <input
                  type="text"
                  value={stream}
                  onChange={(e) => setStream(e.target.value)}
                  placeholder="Unspecified"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-202 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all shadow-sm dark:shadow-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-605 dark:text-slate-400 mb-2">Current Year</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 dark:text-slate-500">
                  <Calendar className="h-4.5 w-4.5" />
                </span>
                <input
                  type="number"
                  min="1"
                  max="6"
                  value={year}
                  onChange={(e) => setYear(e.target.value === '' ? '' : parseInt(e.target.value))}
                  placeholder="Unspecified"
                  className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border ${
                    errors.year ? 'border-rose-500/50' : 'border-slate-202 dark:border-slate-800'
                    } rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all shadow-sm dark:shadow-none`}
                />
              </div>
                {errors.year && <p className="text-xs text-rose-555 dark:text-rose-450 mt-1">{errors.year}</p>}
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl transition-all duration-200 shadow-md shadow-teal-500/10 hover:shadow-teal-500/20 flex items-center gap-2"
              >
                {loading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Profile
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};
