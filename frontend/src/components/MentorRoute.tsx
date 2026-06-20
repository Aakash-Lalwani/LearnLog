import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, Loader } from 'lucide-react';

interface MentorRouteProps {
  children: React.ReactNode;
}

export const MentorRoute: React.FC<MentorRouteProps> = ({ children }) => {
  const { user, isLoading } = useAuth();
  const [showDenied, setShowDenied] = useState(false);
  const [redirect, setRedirect] = useState(false);

  useEffect(() => {
    if (!isLoading && (!user || user.role !== 'MENTOR')) {
      setShowDenied(true);
      const timer = setTimeout(() => {
        setRedirect(true);
      }, 3000); // Show access denied screen for 3 seconds
      return () => clearTimeout(timer);
    }
  }, [user, isLoading]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-100">
        <Loader className="h-8 w-8 animate-spin text-brand-500" />
        <p className="text-sm text-slate-400 mt-2">Authenticating role claims...</p>
      </div>
    );
  }

  if (redirect) {
    return <Navigate to="/" replace />;
  }

  if (showDenied) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-center p-6 text-slate-100">
        <div className="p-4 rounded-full bg-rose-500/10 text-rose-500 border border-rose-500/20 mb-4 animate-bounce">
          <ShieldAlert className="h-10 w-10" />
        </div>
        <h2 className="text-xl font-extrabold text-white">Access Denied</h2>
        <p className="text-sm text-slate-400 mt-2 max-w-md">
          This portal is restricted to academic advisors and coaches. You do not have the required permissions to view student journals.
        </p>
        <p className="text-[10px] text-slate-500 mt-6 font-medium tracking-wide uppercase">
          Redirecting to main dashboard in 3 seconds...
        </p>
      </div>
    );
  }

  return user && user.role === 'MENTOR' ? <>{children}</> : null;
};
