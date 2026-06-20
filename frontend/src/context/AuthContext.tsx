import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api, { setAccessToken, setLogoutCallback } from '../api/axios';
import { User, AuthResponse } from '../types/auth';

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AuthResponse>;
  register: (
    name: string,
    email: string,
    password: string,
    role?: string,
    year?: number | null,
    stream?: string,
    college?: string
  ) => Promise<User>;
  verifyOtp: (email: string, otpCode: string) => Promise<User>;
  logout: () => void;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (email: string, otpCode: string, newPassword: String) => Promise<void>;
  updateProfile: (name: string, year: number | null, stream: string, college: string) => Promise<User>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessTokenState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const logout = useCallback(() => {
    setUser(null);
    setAccessTokenState(null);
    setAccessToken(null);
    localStorage.removeItem('refreshToken');
  }, []);

  // Initialize Auth: check if refresh token exists and restore session silently
  useEffect(() => {
    setLogoutCallback(logout);

    const initializeAuth = async () => {
      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await api.post<AuthResponse>('/api/v1/auth/refresh', {
          refreshToken,
        });
        const { accessToken: newAccessToken, refreshToken: newRefreshToken, user: userData } = response.data;
        
        setAccessTokenState(newAccessToken);
        setAccessToken(newAccessToken);
        localStorage.setItem('refreshToken', newRefreshToken);
        setUser(userData);
      } catch (err) {
        // Refresh token expired or invalid, clear everything
        logout();
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, [logout]);

  const login = async (email: string, password: string): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/api/v1/auth/login', { email, password });
    const { accessToken: token, refreshToken: refreshT, user: userData } = response.data;
    
    setAccessTokenState(token);
    setAccessToken(token);
    localStorage.setItem('refreshToken', refreshT);
    setUser(userData);
    
    return response.data;
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    role?: string,
    year?: number | null,
    stream?: string,
    college?: string
  ): Promise<User> => {
    const response = await api.post<User>('/api/v1/auth/register', {
      name,
      email,
      password,
      role,
      year,
      stream,
      college,
    });
    return response.data;
  };

  const verifyOtp = async (email: string, otpCode: string): Promise<User> => {
    const response = await api.post<User>('/api/v1/auth/verify-otp', { email, otpCode });
    return response.data;
  };

  const forgotPassword = async (email: string): Promise<void> => {
    await api.post('/api/v1/auth/forgot-password', { email });
  };

  const resetPassword = async (email: string, otpCode: string, newPassword: String): Promise<void> => {
    await api.post('/api/v1/auth/reset-password', { email, otpCode, newPassword });
  };

  const updateProfile = async (
    name: string,
    year: number | null,
    stream: string,
    college: string
  ): Promise<User> => {
    const response = await api.put<User>('/api/v1/users/me', {
      name,
      year,
      stream,
      college,
    });
    setUser(response.data);
    return response.data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isLoading,
        login,
        register,
        verifyOtp,
        logout,
        forgotPassword,
        resetPassword,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
