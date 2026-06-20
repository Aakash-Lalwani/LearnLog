import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Navbar } from '../components/Navbar';
import { CourseCard, CourseType } from '../components/CourseCard';
import { Plus, FolderOpen } from 'lucide-react';
import { CardSkeleton } from '../components/SkeletonLoader';

export const Courses: React.FC = () => {
  const [courses, setCourses] = useState<CourseType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await api.get<CourseType[]>('/api/v1/courses');
        setCourses(response.data);
      } catch (err: any) {
        setError('Failed to load courses. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const filteredCourses = courses.filter((c) => {
    if (filterStatus === 'ALL') return true;
    return c.status === filterStatus;
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">My Academic Courses</h1>
            <p className="text-sm text-slate-600 dark:text-slate-450 mt-1">Manage and track your enrolled courses.</p>
          </div>
          <Link
            to="/courses/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl transition-all duration-200 shadow-md shadow-teal-500/10 hover:shadow-teal-500/20"
          >
            <Plus className="h-4.5 w-4.5" />
            Add Course
          </Link>
        </div>

        {/* Filter Toolbar */}
        <div className="flex gap-2 overflow-x-auto pb-4 border-b border-slate-200 dark:border-slate-800 mb-6 scrollbar-hide">
          {['ALL', 'ACTIVE', 'COMPLETED', 'DROPPED'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg border transition-all duration-200 shrink-0 uppercase ${
                filterStatus === status
                  ? 'bg-brand-500/10 text-brand-650 dark:text-brand-400 border-brand-500/30'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-450 text-sm font-medium">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="text-center py-16 px-4 rounded-2xl bg-white dark:bg-slate-900/30 border border-slate-200 dark:border-slate-800 max-w-md mx-auto mt-6 shadow-sm">
            <div className="flex justify-center text-slate-400 dark:text-slate-600 mb-4 animate-pulse">
              <FolderOpen className="h-12 w-12" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">No courses found</h3>
            <p className="text-sm text-slate-650 dark:text-slate-400 mt-1.5">
              {filterStatus === 'ALL'
                ? "You haven't set up any courses yet. Add your first course to begin."
                : `No courses match the status: ${filterStatus.toLowerCase()}`}
            </p>
            {filterStatus === 'ALL' && (
              <Link
                to="/courses/new"
                className="mt-5 inline-flex items-center gap-2 px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-lg text-xs transition-all shadow-md shadow-teal-500/10"
              >
                <Plus className="h-4 w-4" />
                Add Your First Course
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
