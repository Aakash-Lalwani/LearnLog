export interface MentorStudentResponse {
  studentId: string;
  name: string;
  email: string;
  stream?: string | null;
  year?: number | null;
  college?: string | null;
  linkedAt: string;
  totalSessions: number;
  avgUnderstanding: number;
  currentStreak: number;
}

export interface StudentProfile {
  name: string;
  email: string;
  stream?: string | null;
  year?: number | null;
  college?: string | null;
}

export interface CourseSnapshot {
  id: string;
  name: string;
  platform?: string | null;
  enrollmentReason: 'PASSION' | 'PEER' | 'PLACEMENT' | 'CURIOSITY' | 'FORCED';
  status: 'ACTIVE' | 'COMPLETED' | 'DROPPED';
  startDate?: string | null;
  expectedOutcome?: string | null;
}

export interface SessionSnapshot {
  id: string;
  topic: string;
  durationMins: number;
  mood: 'FOCUSED' | 'DISTRACTED' | 'BURNT_OUT' | 'MOTIVATED';
  understanding?: number | null;
  notes?: string | null;
  sessionDate: string;
}

export interface AiReportSummary {
  focusScore: number;
  disciplineScore: number;
  burnoutRisk: string;
  bestTimeSlot: string;
  mostAvoided: string;
  insightBullets: string[];
  generatedAt: string;
}

export interface MentorCommentResponse {
  id: string;
  mentorId: string;
  studentId: string;
  message: string;
  createdAt: string;
}

export interface MentorCommentRequest {
  message: string;
}

export interface StudentJournalResponse {
  profile: StudentProfile;
  courses: CourseSnapshot[];
  recentSessions: SessionSnapshot[];
  latestReport?: AiReportSummary | null;
  comments: MentorCommentResponse[];
}
