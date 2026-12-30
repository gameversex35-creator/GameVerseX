import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, KeyRound, Loader2 } from 'lucide-react';
import {
  AuthAlert,
  AuthCardLayout,
  PasswordRequirements,
  isPasswordStrongEnough,
} from '../../components/auth/AuthCardLayout';
import { ApiError } from '../../config/api';
import { resetPasswordWithToken } from '../../services/authApi';

export const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = (searchParams.get('token') ?? '').trim();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const confirmMismatch =
    confirmPassword.length > 0 && password !== confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    if (!token) {
      setError('Missing password reset token. Please request a new link.');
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
      const res = await resetPasswordWithToken({ token, password });
      setSuccessMessage(
        res.message ||
          'Your password has been reset. Please sign in with your new password.'
      );
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to reset password. This link may have expired or been used.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCardLayout
      icon={<KeyRound className="h-5 w-5" aria-hidden="true" />}
      title="Reset Password"
      subtitle="Choose a strong new password for your GameVerseX account."
    >
      {!token ? (
        <div className="space-y-4">
          <AuthAlert variant="error">
            <strong>Missing or Invalid Reset Link.</strong> This page requires a
            valid password reset token from your email.
          </AuthAlert>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/forgot-password"
              className="rounded-lg bg-[#18a0fb] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#35b2ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
            >
              Request a New Link
            </Link>
            <Link
              to="/signin"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#101216] px-4 py-2 text-xs font-medium text-gray-200 transition hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </div>
      ) : successMessage ? (
        <div className="space-y-4">
          <AuthAlert variant="success">{successMessage}</AuthAlert>
          <Link
            to="/signin"
            className="inline-flex rounded-lg bg-[#18a0fb] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#35b2ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
          >
            Sign In with New Password
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div>
            <label
              htmlFor="reset-password"
              className="mb-1.5 block text-xs font-semibold text-gray-200"
            >
              New Password
            </label>
            <div className="relative">
              <input
                id="reset-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                maxLength={128}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong new password"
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
              htmlFor="reset-confirm"
              className="mb-1.5 block text-xs font-semibold text-gray-200"
            >
              Confirm New Password
            </label>
            <div className="relative">
              <input
                id="reset-confirm"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                maxLength={128}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your new password"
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
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#18a0fb] py-2.5 text-xs font-semibold text-white transition hover:bg-[#35b2ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting && (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            )}
            <span>{submitting ? 'Resetting...' : 'Reset Password'}</span>
          </button>

          <Link
            to="/signin"
            className="inline-flex items-center justify-center gap-1.5 rounded text-xs font-medium text-gray-400 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Sign In</span>
          </Link>
        </form>
      )}
    </AuthCardLayout>
  );
};
