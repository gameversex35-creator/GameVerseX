import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, LogIn } from 'lucide-react';
import {
  AuthAlert,
  AuthCardLayout,
} from '../../components/auth/AuthCardLayout';
import { ApiError } from '../../config/api';
import { useAuth } from '../../context/AuthContext';

export const SignInPage: React.FC = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const fromLocation = (
    location.state as { from?: { pathname?: string; search?: string } } | null
  )?.from;
  const redirectTarget = fromLocation?.pathname
    ? `${fromLocation.pathname}${fromLocation.search ?? ''}`
    : '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password, rememberMe);
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to sign in right now. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCardLayout
      icon={<LogIn className="h-5 w-5" aria-hidden="true" />}
      title="Sign In to GameVerseX"
      subtitle="Access Game Guide Hub, Discovery, Plugin Store, Marketplace, and your profile."
    >
      {isAuthenticated ? (
        <div className="space-y-4">
          <AuthAlert variant="info">
            You are already signed in to your GameVerseX account.
          </AuthAlert>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/profile"
              className="rounded-lg bg-[#18a0fb] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#35b2ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
            >
              Go to Profile
            </Link>
            <Link
              to="/"
              className="rounded-lg border border-white/15 bg-[#101216] px-4 py-2 text-xs font-medium text-gray-200 transition hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
            >
              Home
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div>
            <label
              htmlFor="signin-email"
              className="mb-1.5 block text-xs font-semibold text-gray-200"
            >
              Email Address
            </label>
            <input
              id="signin-email"
              type="email"
              autoComplete="email"
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              disabled={submitting}
              className="w-full rounded-lg border border-white/12 bg-[#101216] px-3 py-2 text-xs sm:text-[13px] text-white placeholder:text-gray-500 transition focus:border-[#18a0fb] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#18a0fb] disabled:opacity-60"
              required
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="signin-password"
                className="block text-xs font-semibold text-gray-200"
              >
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-[11px] font-medium text-[#38bdf8] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb] rounded"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                id="signin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                maxLength={128}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                disabled={submitting}
                className="w-full rounded-lg border border-white/12 bg-[#101216] py-2 pl-3 pr-10 text-xs sm:text-[13px] text-white placeholder:text-gray-500 transition focus:border-[#18a0fb] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#18a0fb] disabled:opacity-60"
                required
              />
              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb] disabled:opacity-50"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-gray-300 select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              disabled={submitting}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-white/20 bg-[#101216] accent-[#18a0fb] disabled:opacity-50"
            />
            <span>Remember me on this device</span>
          </label>

          {error && <AuthAlert variant="error">{error}</AuthAlert>}

          <button
            type="submit"
            disabled={submitting}
            className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#18a0fb] py-2.5 text-xs font-semibold text-white transition hover:bg-[#35b2ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting && (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            )}
            <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
          </button>

          <p className="text-center text-xs text-gray-400">
            Don&apos;t have an account?{' '}
            <Link
              to="/signup"
              state={{ from: fromLocation }}
              className="font-semibold text-[#38bdf8] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb] rounded"
            >
              Create an account
            </Link>
          </p>
        </form>
      )}
    </AuthCardLayout>
  );
};
