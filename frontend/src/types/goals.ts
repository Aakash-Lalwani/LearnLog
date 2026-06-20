export type GoalTargetType = 'STUDY_MINUTES' | 'STUDY_SESSIONS';

export interface Goal {
  id: string;
  userId: string;
  title: string;
  targetType: GoalTargetType;
  targetValue: number;
  currentValue: number;
  weekStart: string;
  isAchieved: boolean;
  streakCount: number;
  createdAt: string;
}
