import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, UserPlus } from 'lucide-react';
import {
  AuthAlert,
  AuthCardLayout,
  PasswordRequirements,
  isPasswordStrongEnough,
} from '../../components/auth/AuthCardLayout';
import { formatFirebaseAuthError, useAuth } from '../../context/AuthContext';

const USERNAME_REGEX = /^[a-z0-9_-]{3,32}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const SignUpPage: React.FC = () => {
  const {
    register,
    loginWithGoogle,
    resendFirebaseVerification,
    isAuthenticated,
  } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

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
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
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
    if (submitting || googleSubmitting) return;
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
        email: result.email,
        verificationEmailSent: result.verificationEmailSent,
      });
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignUp = async () => {
    if (submitting || googleSubmitting) return;
    setError(null);
    setGoogleSubmitting(true);
    try {
      const synced = await loginWithGoogle(true);
      if (synced) {
        navigate(fromLocation?.pathname || '/', { replace: true });
      }
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setGoogleSubmitting(false);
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
              . Please verify your email before accessing protected account
              features.
            </AuthAlert>
          ) : (
            <AuthAlert variant="warning">
              <strong>Account created!</strong> We could not send the
              verification email to{' '}
              <span className="font-semibold text-white">
                {registrationResult.email}
              </span>{' '}
              right now. You can retry sending it below.
            </AuthAlert>
          )}

          {error && <AuthAlert variant="error">{error}</AuthAlert>}

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={resending}
              onClick={async () => {
                setResending(true);
                setError(null);
                try {
                  await resendFirebaseVerification();
                  setRegistrationResult((prev) =>
                    prev ? { ...prev, verificationEmailSent: true } : prev
                  );
                } catch (err) {
                  setError(formatFirebaseAuthError(err));
                } finally {
                  setResending(false);
                }
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-black transition hover:bg-[#e5e5e5] disabled:opacity-60"
            >
              {resending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{resending ? 'Sending...' : 'Resend Verification Email'}</span>
            </button>
            <Link
              to="/signin"
              className="rounded-lg border border-white/15 bg-[#050507] px-4 py-2 text-xs font-medium text-gray-200 transition hover:border-white/25 hover:text-white"
            >
              Go to Sign In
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
              className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-black transition hover:bg-[#e5e5e5]"
            >
              Go to Profile
            </Link>
            <Link
              to="/"
              className="rounded-lg border border-white/15 bg-[#050507] px-4 py-2 text-xs font-medium text-gray-200 transition hover:border-white/25 hover:text-white"
            >
              Home
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5" noValidate>
          <button
            type="button"
            disabled={submitting || googleSubmitting}
            onClick={() => void handleGoogleSignUp()}
            className="inline-flex w-full items-center justify-center gap-2.5 rounded-lg border border-white/15 bg-[#050507] py-2.5 text-xs font-medium text-white transition hover:border-white/35 hover:bg-white/6 disabled:opacity-60"
          >
            {googleSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1Z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09a6.97 6.97 0 0 1 0-4.18V7.07H2.18a11.01 11.01 0 0 0 0 9.86l3.66-2.84Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
                />
              </svg>
            )}
            <span>
              {googleSubmitting ? 'Connecting...' : 'Continue with Google'}
            </span>
          </button>

          <div className="flex items-center gap-3 text-[11px] text-[#767676]">
            <span className="h-px flex-1 bg-white/10" />
            <span>or sign up with email</span>
            <span className="h-px flex-1 bg-white/10" />
          </div>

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
              disabled={submitting || googleSubmitting}
              aria-invalid={usernameInvalid}
              className={`w-full rounded-lg border bg-[#050507] px-3 py-2 text-xs sm:text-[13px] text-white placeholder:text-gray-500 transition focus:outline-none focus-visible:ring-1 disabled:opacity-60 ${
                usernameInvalid
                  ? 'border-rose-500/60 focus:border-rose-400 focus-visible:ring-rose-400'
                  : 'border-white/12 focus:border-white/55 focus-visible:ring-white/40'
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
              disabled={submitting || googleSubmitting}
              className="w-full rounded-lg border border-white/12 bg-[#050507] px-3 py-2 text-xs sm:text-[13px] text-white placeholder:text-gray-500 transition focus:border-white/55 focus:outline-none focus-visible:ring-1 focus-visible:ring-white/40 disabled:opacity-60"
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
              disabled={submitting || googleSubmitting}
              className="w-full rounded-lg border border-white/12 bg-[#050507] px-3 py-2 text-xs sm:text-[13px] text-white placeholder:text-gray-500 transition focus:border-white/55 focus:outline-none focus-visible:ring-1 focus-visible:ring-white/40 disabled:opacity-60"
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
                disabled={submitting || googleSubmitting}
                className="w-full rounded-lg border border-white/12 bg-[#050507] py-2 pl-3 pr-10 text-xs sm:text-[13px] text-white placeholder:text-gray-500 transition focus:border-white/55 focus:outline-none focus-visible:ring-1 focus-visible:ring-white/40 disabled:opacity-60"
                required
              />
              <button
                type="button"
                disabled={submitting || googleSubmitting}
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 transition hover:text-white disabled:opacity-50"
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
                disabled={submitting || googleSubmitting}
                aria-invalid={confirmMismatch}
                className={`w-full rounded-lg border bg-[#050507] py-2 pl-3 pr-10 text-xs sm:text-[13px] text-white placeholder:text-gray-500 transition focus:outline-none focus-visible:ring-1 disabled:opacity-60 ${
                  confirmMismatch
                    ? 'border-rose-500/60 focus:border-rose-400 focus-visible:ring-rose-400'
                    : 'border-white/12 focus:border-white/55 focus-visible:ring-white/40'
                }`}
                required
              />
              <button
                type="button"
                disabled={submitting || googleSubmitting}
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={
                  showConfirm
                    ? 'Hide confirm password'
                    : 'Show confirm password'
                }
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 transition hover:text-white disabled:opacity-50"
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
            disabled={submitting || googleSubmitting}
            className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-white py-2.5 text-xs font-semibold text-black transition hover:bg-[#e5e5e5] disabled:cursor-not-allowed disabled:opacity-60"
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
              className="font-semibold text-white hover:underline rounded"
            >
              Sign In
            </Link>
          </p>
        </form>
      )}
    </AuthCardLayout>
  );
};
