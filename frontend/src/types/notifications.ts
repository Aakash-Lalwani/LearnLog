export type NotificationType = 'INACTIVITY' | 'BURNOUT' | 'STREAK' | 'REPORT_READY';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  message: string;
  isRead: boolean;
  createdAt: string;
}
