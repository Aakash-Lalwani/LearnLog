export type Role = 'STUDENT' | 'MENTOR' | 'ADMIN';
export type Plan = 'FREE' | 'PREMIUM';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  year?: number | null;
  stream?: string | null;
  college?: string | null;
  isVerified: boolean;
  plan: Plan;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  user: User;
}

export interface ApiErrorResponse {
  success: boolean;
  status: number;
  error: string;
  message: string;
  errors?: Record<string, string>;
  timestamp: string;
}
