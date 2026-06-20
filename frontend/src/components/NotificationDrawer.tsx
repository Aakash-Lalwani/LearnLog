import React from 'react';
import { X, Check, Trash2, Sparkles, Flame, Clock, AlertTriangle, Inbox, CheckSquare } from 'lucide-react';
import { Notification, NotificationType } from '../types/notifications';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onDelete: (id: string) => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onDelete,
}) => {
  if (!isOpen) return null;

  const unreadNotifications = notifications.filter((n) => !n.isRead);

  const getNotificationStyles = (type: NotificationType) => {
    switch (type) {
      case 'REPORT_READY':
        return {
          icon: <Sparkles className="h-5 w-5 text-emerald-400" />,
          bg: 'bg-emerald-500/10 border-emerald-500/20',
          dot: 'bg-emerald-400',
        };
      case 'BURNOUT':
        return {
          icon: <AlertTriangle className="h-5 w-5 text-rose-400" />,
          bg: 'bg-rose-500/10 border-rose-500/20',
          dot: 'bg-rose-400',
        };
      case 'STREAK':
        return {
          icon: <Flame className="h-5 w-5 text-amber-400" />,
          bg: 'bg-amber-500/10 border-amber-500/20',
          dot: 'bg-amber-400',
        };
      case 'INACTIVITY':
        return {
          icon: <Clock className="h-5 w-5 text-blue-400" />,
          bg: 'bg-blue-500/10 border-blue-500/20',
          dot: 'bg-blue-400',
        };
      default:
        return {
          icon: <Inbox className="h-5 w-5 text-slate-400" />,
          bg: 'bg-slate-500/10 border-slate-500/20',
          dot: 'bg-slate-400',
        };
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40 transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-slate-900/95 border-l border-slate-800 z-50 flex flex-col shadow-2xl backdrop-blur-md transition-transform duration-300 transform translate-x-0">
        {/* Header */}
        <div className="p-4 border-b border-slate-850 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-white">Notifications</h2>
            {unreadNotifications.length > 0 && (
              <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-brand-500/20 text-brand-400 border border-brand-500/35">
                {unreadNotifications.length} new
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {unreadNotifications.length > 0 && (
              <button
                onClick={onMarkAllAsRead}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all duration-200 text-xs flex items-center gap-1 font-semibold"
                title="Mark all as read"
              >
                <CheckSquare className="h-4 w-4 text-brand-400" />
                <span>Clear All</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {notifications.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6">
              <div className="p-4 rounded-full bg-slate-800/50 text-slate-500 border border-slate-700/30 mb-4">
                <Inbox className="h-8 w-8" />
              </div>
              <h3 className="font-semibold text-slate-300 text-sm">Inbox Empty</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                You're all caught up! Behavioral warnings and report logs will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((notification) => {
                const style = getNotificationStyles(notification.type);
                return (
                  <div
                    key={notification.id}
                    className={`p-4 rounded-xl border relative overflow-hidden transition-all duration-200 ${style.bg} ${
                      !notification.isRead ? 'shadow-md shadow-slate-950/20' : 'opacity-70'
                    }`}
                  >
                    {/* Unread Glow Accent */}
                    {!notification.isRead && (
                      <div className="absolute top-3 right-3 flex h-2 w-2">
                        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${style.dot}`}></span>
                        <span className={`relative inline-flex rounded-full h-2 w-2 ${style.dot}`}></span>
                      </div>
                    )}

                    <div className="flex gap-3">
                      <div className="mt-0.5 shrink-0">{style.icon}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            {notification.type.replace('_', ' ')}
                          </span>
                          <span className="text-[10px] text-slate-500 shrink-0 font-medium">
                            {new Date(notification.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <p className="text-xs text-slate-200 mt-1 leading-relaxed break-words">
                          {notification.message}
                        </p>

                        <div className="flex items-center justify-end gap-2 mt-3 pt-2 border-t border-slate-800/40">
                          {!notification.isRead && (
                            <button
                              onClick={() => onMarkAsRead(notification.id)}
                              className="text-[10px] font-bold text-brand-400 hover:text-brand-300 flex items-center gap-1 py-1 px-2 rounded hover:bg-teal-500/5 transition-all"
                            >
                              <Check className="h-3 w-3" />
                              Mark Read
                            </button>
                          )}
                          <button
                            onClick={() => onDelete(notification.id)}
                            className="text-[10px] font-bold text-slate-500 hover:text-rose-400 flex items-center gap-1 py-1 px-2 rounded hover:bg-rose-500/5 transition-all"
                          >
                            <Trash2 className="h-3 w-3" />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
};
