import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import api from '../api/axios';
import { Goal, GoalTargetType } from '../types/goals';
import {
  Target,
  Flame,
  Plus,
  Trash2,
  Edit,
  CheckCircle,
  Clock,
  AlertCircle,
  X,
  Award,
  BookOpen
} from 'lucide-react';
import { CardSkeleton, StatsSkeleton } from '../components/SkeletonLoader';
import { useToast } from '../context/ToastContext';

export const Goals: React.FC = () => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { showToast } = useToast();

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [targetType, setTargetType] = useState<GoalTargetType>('STUDY_MINUTES');
  const [targetValue, setTargetValue] = useState<number>(120);

  // Fetch Goals
  const fetchGoals = async () => {
    try {
      const res = await api.get<Goal[]>('/api/v1/goals');
      setGoals(res.data);
    } catch (err: any) {
      console.error(err);
      setError('Failed to load study goals.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const openCreateModal = () => {
    setTitle('');
    setTargetType('STUDY_MINUTES');
    setTargetValue(120);
    setError('');
    setIsCreateModalOpen(true);
  };

  const openEditModal = (goal: Goal) => {
    setSelectedGoal(goal);
    setTitle(goal.title);
    setTargetType(goal.targetType);
    setTargetValue(goal.targetValue);
    setError('');
    setIsEditModalOpen(true);
  };

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || targetValue <= 0) {
      setError('Please provide a valid title and target value.');
      return;
    }

    try {
      setError('');
      await api.post('/api/v1/goals', {
        title,
        targetType,
        targetValue,
      });
      setIsCreateModalOpen(false);
      showToast('Weekly goal created successfully.', 'success');
      fetchGoals();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create goal.');
      showToast('Failed to create goal.', 'error');
    }
  };

  const handleUpdateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGoal) return;
    if (!title.trim() || targetValue <= 0) {
      setError('Please provide a valid title and target value.');
      return;
    }

    try {
      setError('');
      await api.put(`/api/v1/goals/${selectedGoal.id}`, {
        title,
        targetType,
        targetValue,
      });
      setIsEditModalOpen(false);
      setSelectedGoal(null);
      showToast('Weekly goal updated successfully.', 'success');
      fetchGoals();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update goal.');
      showToast('Failed to update goal.', 'error');
    }
  };

  const handleDeleteGoal = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this study goal?')) return;
    try {
      await api.delete(`/api/v1/goals/${id}`);
      showToast('Weekly goal deleted successfully.', 'success');
      fetchGoals();
    } catch (err: any) {
      console.error(err);
      showToast('Failed to delete study goal.', 'error');
    }
  };

  const formatProgressText = (goal: Goal) => {
    if (goal.targetType === 'STUDY_MINUTES') {
      const currentHours = Math.floor(goal.currentValue / 60);
      const currentMins = goal.currentValue % 60;
      const targetHours = Math.floor(goal.targetValue / 60);
      const targetMins = goal.targetValue % 60;

      let currentStr = currentHours > 0 ? `${currentHours}h ` : '';
      currentStr += `${currentMins}m`;

      let targetStr = targetHours > 0 ? `${targetHours}h ` : '';
      if (targetMins > 0) targetStr += `${targetMins}m`;

      return `${currentStr} / ${targetStr}`;
    } else {
      return `${goal.currentValue} / ${goal.targetValue} sessions`;
    }
  };

  const totalGoalsCount = goals.length;
  const achievedGoalsCount = goals.filter((g) => g.isAchieved).length;
  const maxStreak = goals.reduce((max, g) => (g.streakCount > max ? g.streakCount : max), 0);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {/* Welcome Header */}
        <div className="mb-8 p-6 rounded-2xl glass-panel relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/5 rounded-full blur-3xl -z-10"></div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold text-brand-605 dark:text-brand-400 uppercase tracking-widest">Behavioral Alignment</span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1 flex items-center gap-2">
                <Target className="h-7 w-7 text-brand-500 dark:text-brand-400 animate-pulse" />
                Weekly Study Goals
              </h1>
              <p className="text-sm text-slate-605 dark:text-slate-400 mt-1.5 max-w-2xl">
                Define study targets, track dynamic logs, and protect your consistency streak. Goals reset every week.
              </p>
            </div>
            
            <button
              onClick={openCreateModal}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl transition-all duration-200 shadow-lg shadow-teal-500/10 hover:shadow-teal-500/20 text-xs shrink-0 self-start sm:self-center"
            >
              <Plus className="h-4 w-4" />
              Set Weekly Goal
            </button>
          </div>
        </div>

        {/* Goals Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none flex items-center gap-4 relative overflow-hidden">
            <div className="p-3 rounded-xl bg-teal-500/10 text-brand-650 dark:text-brand-400 border border-teal-500/20">
              <Target className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 dark:text-slate-400">Active Goals</span>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">{totalGoalsCount}</h3>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none flex items-center gap-4 relative overflow-hidden">
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-650 dark:text-emerald-400 border border-emerald-500/20">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 dark:text-slate-400">Completed This Week</span>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                {achievedGoalsCount} / {totalGoalsCount}
              </h3>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none flex items-center gap-4 relative overflow-hidden">
            <div className="p-3 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              <Flame className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 dark:text-slate-400">Longest Goal Streak</span>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                {maxStreak} {maxStreak === 1 ? 'week' : 'weeks'}
              </h3>
            </div>
          </div>
        </div>

        {/* Goals List */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : goals.length === 0 ? (
          <div className="text-center py-16 px-6 glass-panel rounded-2xl border border-slate-200 dark:border-slate-850">
            <div className="p-4 rounded-full bg-slate-50 dark:bg-slate-900 text-slate-400 dark:text-slate-650 border border-slate-200 dark:border-slate-800 inline-block mb-4">
              <Target className="h-10 w-10 text-slate-500" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-300">No Goals Defined</h3>
            <p className="text-sm text-slate-650 dark:text-slate-400 mt-1.5 max-w-md mx-auto">
              Setting weekly goals helps reinforce consistency. Create a study goal now to start tracking your performance.
            </p>
            <button
              onClick={openCreateModal}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-350 dark:hover:border-slate-705 text-slate-800 dark:text-slate-300 font-bold rounded-xl transition-all duration-200 text-xs shadow-sm"
            >
              <Plus className="h-4 w-4 text-brand-500 dark:text-brand-400" />
              Set Your First Goal
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {goals.map((goal) => {
              const progressPercentage = Math.min(
                100,
                Math.round((goal.currentValue / goal.targetValue) * 100)
              );

              return (
                <div
                  key={goal.id}
                  className={`p-6 rounded-2xl border transition-all duration-200 relative overflow-hidden bg-white dark:bg-slate-900 flex flex-col justify-between shadow-sm dark:shadow-none ${
                    goal.isAchieved
                      ? 'border-emerald-500/30 dark:border-emerald-500/25 shadow-emerald-500/5'
                      : 'border-slate-200 dark:border-slate-800 hover:border-brand-400 dark:hover:border-slate-700'
                  }`}
                >
                  <div>
                    {/* Header */}
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] uppercase font-extrabold tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                            {goal.targetType === 'STUDY_MINUTES' ? (
                              <Clock className="h-3 w-3 text-slate-500 dark:text-slate-400" />
                            ) : (
                              <BookOpen className="h-3 w-3 text-slate-500 dark:text-slate-400" />
                            )}
                            {goal.targetType.replace('_', ' ')}
                          </span>
                        </div>
                        <h4 className="text-base font-bold text-slate-900 dark:text-white mt-1">{goal.title}</h4>
                      </div>

                      {/* Streak badge */}
                      {goal.streakCount > 0 && (
                        <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/25 shrink-0">
                          <Flame className="h-3.5 w-3.5 fill-amber-550/20" />
                          <span className="text-[10px] font-black">{goal.streakCount} wk streak</span>
                        </div>
                      )}
                    </div>

                    {/* Progress Indicator */}
                    <div className="mt-6">
                      <div className="flex justify-between items-end mb-2">
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-450">Progress</span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">{formatProgressText(goal)}</span>
                      </div>

                      <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            goal.isAchieved
                              ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                              : 'bg-gradient-to-r from-teal-500 to-cyan-400'
                          }`}
                          style={{ width: `${progressPercentage}%` }}
                        />
                      </div>
                      
                      <div className="flex justify-between items-center mt-3">
                        <span className="text-[10px] text-slate-500 dark:text-slate-450 font-medium">
                          Week starting: {new Date(goal.weekStart).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                        </span>
                        <span className="text-[10px] text-brand-600 dark:text-brand-400 font-bold">
                          {progressPercentage}% Met
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/60">
                    <div className="flex items-center gap-1.5">
                      {goal.isAchieved ? (
                        <span className="flex items-center gap-1.5 text-xs text-emerald-650 dark:text-emerald-400 font-bold bg-emerald-500/10 py-1 px-2.5 rounded-lg border border-emerald-500/20">
                          <CheckCircle className="h-3.5 w-3.5" />
                          Goal Achieved
                        </span>
                      ) : (
                        <span className="text-xs text-slate-500 dark:text-slate-450 font-medium italic">
                          Keep studying to meet target
                        </span>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditModal(goal)}
                        className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white border border-slate-200 dark:border-slate-700 transition-all"
                        title="Edit Goal"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteGoal(goal.id)}
                        className="p-1.5 rounded-lg bg-slate-55/40 dark:bg-slate-800 hover:bg-rose-500/10 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-450 border border-slate-200 dark:border-slate-700 transition-all"
                        title="Delete Goal"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Modal Backdrop shared */}
      {(isCreateModalOpen || isEditModalOpen) && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-6 relative animate-toast">
            <button
              onClick={() => {
                setIsCreateModalOpen(false);
                setIsEditModalOpen(false);
              }}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-705 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
              <Target className="h-5 w-5 text-brand-500 dark:text-brand-400" />
              {isCreateModalOpen ? 'Create Weekly Goal' : 'Edit Study Goal'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
              Specify your target metric and values. Progress aggregates logged study sessions for this calendar week.
            </p>

            <form onSubmit={isCreateModalOpen ? handleCreateGoal : handleUpdateGoal} className="space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                  Goal Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Daily Math Review, Weekly aggregate study"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-slate-200 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all"
                  maxLength={200}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                    Metric Type
                  </label>
                  <select
                    value={targetType}
                    onChange={(e) => setTargetType(e.target.value as GoalTargetType)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-slate-200 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all"
                  >
                    <option value="STUDY_MINUTES">Study Minutes</option>
                    <option value="STUDY_SESSIONS">Sessions Count</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                    {targetType === 'STUDY_MINUTES' ? 'Minutes Target' : 'Sessions Target'}
                  </label>
                  <input
                    type="number"
                    value={targetValue}
                    onChange={(e) => setTargetValue(parseInt(e.target.value) || 0)}
                    min={1}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-slate-200 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all"
                    required
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateModalOpen(false);
                    setIsEditModalOpen(false);
                  }}
                  className="px-4 py-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-all text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white rounded-xl transition-all text-xs font-bold"
                >
                  {isCreateModalOpen ? 'Create Goal' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
