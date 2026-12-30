import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AppShell } from '../layout/AppShell';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <AppShell>
        <div
          className="flex min-h-[50dvh] items-center justify-center"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center gap-2.5 text-xs text-gray-300">
            <Loader2
              className="h-4 w-4 animate-spin text-[#18a0fb]"
              aria-hidden="true"
            />
            <span>Verifying session...</span>
          </div>
        </div>
      </AppShell>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  if (allowedRoles && (!user || !allowedRoles.includes(user.role))) {
    return (
      <AppShell>
        <div
          role="alert"
          className="mx-auto my-8 flex max-w-md flex-col items-center justify-center rounded-2xl border border-rose-500/25 bg-[#161920] p-8 text-center shadow-xl"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/12 text-rose-400">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-base font-bold text-white">
            403 — Access Denied
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-gray-400">
            You do not have permission to view this page. If you believe this is
            a mistake, sign in with an authorized account or contact support.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#18a0fb] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#35b2ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return Home</span>
            </Link>
            <Link
              to="/profile"
              className="rounded-lg border border-white/15 bg-[#101216] px-4 py-2 text-xs font-medium text-gray-200 transition hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
            >
              Go to Profile
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  return <>{children}</>;
};
