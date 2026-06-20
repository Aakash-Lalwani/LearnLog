import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, BookOpen, Settings, Bell, Target, Home, Calendar, BrainCircuit, Menu, X } from 'lucide-react';
import api from '../api/axios';
import { Notification } from '../types/notifications';
import { NotificationDrawer } from './NotificationDrawer';
import { ThemeToggle } from './ThemeToggle';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch notifications list
  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const res = await api.get<Notification[]>('/api/v1/notifications');
      setNotifications(res.data);
      setUnreadCount(res.data.filter((n) => !n.isRead).length);
    } catch (err) {
      console.error('Failed to fetch notifications', err);
    }
  };

  // Poll for new notifications every 30 seconds
  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleBellClick = () => {
    setIsDrawerOpen(true);
    fetchNotifications(); // Fetch fresh data on open
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await api.put(`/api/v1/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Failed to mark notification as read', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.put('/api/v1/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Failed to mark all notifications as read', err);
    }
  };

  const handleDeleteNotification = async (id: string) => {
    try {
      await api.delete(`/api/v1/notifications/${id}`);
      setNotifications((prev) => {
        const updated = prev.filter((n) => n.id !== id);
        setUnreadCount(updated.filter((n) => !n.isRead).length);
        return updated;
      });
    } catch (err) {
      console.error('Failed to delete notification', err);
    }
  };

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <>
      <nav className="glass-panel sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md px-4 sm:px-6 py-4 transition-colors duration-250">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo & Desktop Nav Links */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="p-2 rounded-lg bg-teal-500/10 text-brand-500 border border-teal-500/20 group-hover:bg-teal-500/20 transition-all duration-300">
                <BookOpen className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-lg tracking-tight text-slate-800 dark:text-white group-hover:text-brand-500 transition-colors">LearnLog</span>
                <span className="text-[10px] text-slate-400 dark:text-slate-450 hidden sm:inline -mt-1 font-medium uppercase tracking-wider">AI Academic Coach</span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            {user && (
              <div className="hidden lg:flex items-center gap-1">
                <Link
                  to="/"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
                    isActive('/')
                      ? 'bg-teal-500/10 text-brand-500 border border-teal-500/20'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900/60 border border-transparent'
                  }`}
                >
                  <Home className="h-3.5 w-3.5" />
                  Dashboard
                </Link>
                <Link
                  to="/courses"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
                    isActive('/courses')
                      ? 'bg-teal-500/10 text-brand-500 border border-teal-500/20'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900/60 border border-transparent'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Courses
                </Link>
                <Link
                  to="/sessions"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
                    isActive('/sessions')
                      ? 'bg-teal-500/10 text-brand-500 border border-teal-500/20'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900/60 border border-transparent'
                  }`}
                >
                  <Calendar className="h-3.5 w-3.5" />
                  Sessions
                </Link>
                <Link
                  to="/reports"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
                    isActive('/reports')
                      ? 'bg-teal-500/10 text-brand-500 border border-teal-500/20'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900/60 border border-transparent'
                  }`}
                >
                  <BrainCircuit className="h-3.5 w-3.5" />
                  AI Reports
                </Link>
                <Link
                  to="/goals"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
                    isActive('/goals')
                      ? 'bg-teal-500/10 text-brand-500 border border-teal-500/20'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900/60 border border-transparent'
                  }`}
                >
                  <Target className="h-3.5 w-3.5" />
                  Weekly Goals
                </Link>
              </div>
            )}
          </div>

          {/* User Profile, Theme Switcher & Mobile toggle */}
          {user ? (
            <div className="flex items-center gap-3">
              <div className="hidden md:flex flex-col text-right">
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{user.name}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">{user.email}</span>
              </div>

              <div className="h-8 w-px bg-slate-200 dark:bg-slate-800 hidden md:block"></div>

              <div className="flex items-center gap-1.5">
                {/* Theme Toggle */}
                <ThemeToggle />

                {/* Notification Bell */}
                <button
                  onClick={handleBellClick}
                  className="p-2 rounded-lg text-slate-400 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200 relative shrink-0"
                  title="Notifications"
                >
                  <Bell className="h-4.5 w-4.5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                    </span>
                  )}
                </button>

                <Link
                  to="/profile"
                  className="p-2 rounded-lg text-slate-400 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200 shrink-0"
                  title="Profile Settings"
                >
                  <Settings className="h-4.5 w-4.5" />
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-lg text-rose-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all duration-200 shrink-0"
                  title="Log Out"
                >
                  <LogOut className="h-4.5 w-4.5" />
                </button>

                {/* Hamburger menu for mobile */}
                <button
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="lg:hidden p-2 rounded-lg text-slate-450 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                  aria-label="Toggle mobile menu"
                >
                  {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <ThemeToggle />
            </div>
          )}
        </div>
      </nav>

      {/* Mobile Navigation Drawer Dropdown */}
      {isMobileMenuOpen && user && (
        <div className="lg:hidden fixed inset-0 z-30 pt-20 pb-4 px-4 bg-slate-950/40 backdrop-blur-md transition-opacity duration-300">
          <div className="w-full max-w-sm ml-auto glass-panel p-4 flex flex-col gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl rounded-2xl">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 py-1 mb-1 border-b border-slate-100 dark:border-slate-800/40">Navigation Menu</h3>
            <Link
              to="/"
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                isActive('/')
                  ? 'bg-teal-500/10 text-brand-500 border border-teal-500/10'
                  : 'text-slate-600 dark:text-slate-355 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Home className="h-4 w-4 text-brand-500" />
              Dashboard
            </Link>
            <Link
              to="/courses"
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                isActive('/courses')
                  ? 'bg-teal-500/10 text-brand-500 border border-teal-500/10'
                  : 'text-slate-600 dark:text-slate-355 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <BookOpen className="h-4 w-4 text-brand-500" />
              Courses
            </Link>
            <Link
              to="/sessions"
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                isActive('/sessions')
                  ? 'bg-teal-500/10 text-brand-500 border border-teal-500/10'
                  : 'text-slate-600 dark:text-slate-355 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Calendar className="h-4 w-4 text-brand-500" />
              Sessions Log
            </Link>
            <Link
              to="/reports"
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                isActive('/reports')
                  ? 'bg-teal-500/10 text-brand-500 border border-teal-500/10'
                  : 'text-slate-600 dark:text-slate-355 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <BrainCircuit className="h-4 w-4 text-brand-500" />
              AI reports
            </Link>
            <Link
              to="/goals"
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                isActive('/goals')
                  ? 'bg-teal-500/10 text-brand-500 border border-teal-500/10'
                  : 'text-slate-600 dark:text-slate-355 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Target className="h-4 w-4 text-brand-500" />
              Weekly Goals
            </Link>
          </div>
        </div>
      )}

      {/* Slide-out Drawer */}
      <NotificationDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        notifications={notifications}
        onMarkAsRead={handleMarkAsRead}
        onMarkAllAsRead={handleMarkAllAsRead}
        onDelete={handleDeleteNotification}
      />
    </>
  );
};
