import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Loader2, UserPlus } from 'lucide-react';
import {
  AuthAlert,
  AuthCardLayout,
  PasswordRequirements,
  isPasswordStrongEnough,
} from '../../components/auth/AuthCardLayout';
import { ApiError } from '../../config/api';
import { useAuth } from '../../context/AuthContext';

const USERNAME_REGEX = /^[a-z0-9_-]{3,32}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const SignUpPage: React.FC = () => {
  const { register, isAuthenticated } = useAuth();
  const location = useLocation();

  const fromLocation = (
    location.state as { from?: { pathname?: string; search?: string } } | null
  )?.from;

  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registrationResult, setRegistrationResult] = useState<{
    email: string;
    verificationEmailSent: boolean;
  } | null>(null);

  const normalizedUsername = username.trim().toLowerCase();
  const usernameInvalid =
    normalizedUsername.length > 0 && !USERNAME_REGEX.test(normalizedUsername);
  const confirmMismatch =
    confirmPassword.length > 0 && password !== confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    if (!USERNAME_REGEX.test(normalizedUsername)) {
      setError(
        'Username must be 3–32 characters and contain only lowercase letters, numbers, underscores, or hyphens.'
      );
      return;
    }

    if (displayName.trim().length > 64) {
      setError('Display name must be 64 characters or fewer.');
      return;
    }

    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!isPasswordStrongEnough(password)) {
      setError(
        'Password must be 8–128 characters and include at least one letter and one number.'
      );
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await register({
        username: normalizedUsername,
        displayName: displayName.trim() || normalizedUsername,
        email: email.trim().toLowerCase(),
        password,
      });
      setRegistrationResult({
        email: result.user.email,
        verificationEmailSent: result.verificationEmailSent,
      });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to create account right now. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCardLayout
      icon={<UserPlus className="h-5 w-5" aria-hidden="true" />}
      title="Create GameVerseX Account"
      subtitle="Join GameVerseX to publish guides, plugins, reviews, and customize your profile."
    >
      {registrationResult ? (
        <div className="space-y-4">
          {registrationResult.verificationEmailSent ? (
            <AuthAlert variant="success">
              <strong>Account created!</strong> We sent a verification link to{' '}
              <span className="font-semibold text-white">
                {registrationResult.email}
              </span>
              . Please check your inbox (and spam/junk folder) to verify your
              email address.
            </AuthAlert>
          ) : (
            <AuthAlert variant="warning">
              <strong>Account created!</strong> Email delivery is currently
              unavailable, so we could not send a verification link to{' '}
              <span className="font-semibold text-white">
                {registrationResult.email}
              </span>{' '}
              automatically. You can resend the verification email anytime from
              your Profile page once email service is configured.
            </AuthAlert>
          )}

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/profile"
              className="rounded-lg bg-[#18a0fb] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#35b2ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
            >
              Go to Profile
            </Link>
            <Link
              to="/signin"
              className="rounded-lg border border-white/15 bg-[#101216] px-4 py-2 text-xs font-medium text-gray-200 transition hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
            >
              Sign In
            </Link>
            <Link
              to="/"
              className="rounded-lg border border-white/15 bg-[#101216] px-4 py-2 text-xs font-medium text-gray-200 transition hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
            >
              Home
            </Link>
          </div>
        </div>
      ) : isAuthenticated ? (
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
        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5" noValidate>
          <div>
            <label
              htmlFor="signup-username"
              className="mb-1.5 block text-xs font-semibold text-gray-200"
            >
              Username
            </label>
            <input
              id="signup-username"
              type="text"
              autoComplete="username"
              maxLength={32}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g., shadow_hunter"
              disabled={submitting}
              aria-invalid={usernameInvalid}
              className={`w-full rounded-lg border bg-[#101216] px-3 py-2 text-xs sm:text-[13px] text-white placeholder:text-gray-500 transition focus:outline-none focus-visible:ring-1 disabled:opacity-60 ${
                usernameInvalid
                  ? 'border-rose-500/60 focus:border-rose-400 focus-visible:ring-rose-400'
                  : 'border-white/12 focus:border-[#18a0fb] focus-visible:ring-[#18a0fb]'
              }`}
              required
            />
            <p
              className={`mt-1 text-[11px] ${
                usernameInvalid ? 'text-rose-400' : 'text-gray-500'
              }`}
            >
              3–32 characters: lowercase letters, numbers, underscores, or
              hyphens.
            </p>
          </div>

          <div>
            <label
              htmlFor="signup-displayname"
              className="mb-1.5 block text-xs font-semibold text-gray-200"
            >
              Display Name <span className="font-normal text-gray-500">(optional)</span>
            </label>
            <input
              id="signup-displayname"
              type="text"
              maxLength={64}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g., Shadow Hunter"
              disabled={submitting}
              className="w-full rounded-lg border border-white/12 bg-[#101216] px-3 py-2 text-xs sm:text-[13px] text-white placeholder:text-gray-500 transition focus:border-[#18a0fb] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#18a0fb] disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="signup-email"
              className="mb-1.5 block text-xs font-semibold text-gray-200"
            >
              Email Address
            </label>
            <input
              id="signup-email"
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
            <label
              htmlFor="signup-password"
              className="mb-1.5 block text-xs font-semibold text-gray-200"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                maxLength={128}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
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
            <PasswordRequirements password={password} />
          </div>

          <div>
            <label
              htmlFor="signup-confirm"
              className="mb-1.5 block text-xs font-semibold text-gray-200"
            >
              Confirm Password
            </label>
            <div className="relative">
              <input
                id="signup-confirm"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                maxLength={128}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                disabled={submitting}
                aria-invalid={confirmMismatch}
                className={`w-full rounded-lg border bg-[#101216] py-2 pl-3 pr-10 text-xs sm:text-[13px] text-white placeholder:text-gray-500 transition focus:outline-none focus-visible:ring-1 disabled:opacity-60 ${
                  confirmMismatch
                    ? 'border-rose-500/60 focus:border-rose-400 focus-visible:ring-rose-400'
                    : 'border-white/12 focus:border-[#18a0fb] focus-visible:ring-[#18a0fb]'
                }`}
                required
              />
              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={
                  showConfirm
                    ? 'Hide confirm password'
                    : 'Show confirm password'
                }
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb] disabled:opacity-50"
              >
                {showConfirm ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {confirmMismatch && (
              <p className="mt-1 text-[11px] text-rose-400">
                Passwords do not match.
              </p>
            )}
          </div>

          {error && <AuthAlert variant="error">{error}</AuthAlert>}

          <button
            type="submit"
            disabled={submitting}
            className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#18a0fb] py-2.5 text-xs font-semibold text-white transition hover:bg-[#35b2ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting && (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            )}
            <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
          </button>

          <p className="text-center text-xs text-gray-400">
            Already have an account?{' '}
            <Link
              to="/signin"
              state={{ from: fromLocation }}
              className="font-semibold text-[#38bdf8] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb] rounded"
            >
              Sign In
            </Link>
          </p>
        </form>
      )}
    </AuthCardLayout>
  );
};
