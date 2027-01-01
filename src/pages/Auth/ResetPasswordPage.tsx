import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { confirmPasswordReset, verifyPasswordResetCode } from 'firebase/auth';
import { ArrowLeft, Eye, EyeOff, KeyRound, Loader2 } from 'lucide-react';
import {
  AuthAlert,
  AuthCardLayout,
  PasswordRequirements,
  isPasswordStrongEnough,
} from '../../components/auth/AuthCardLayout';
import { ApiError } from '../../config/api';
import { firebaseAuth } from '../../config/firebase';
import { formatFirebaseAuthError } from '../../context/AuthContext';
import { resetPasswordWithToken } from '../../services/authApi';

export const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const oobCode = (searchParams.get('oobCode') ?? '').trim();
  const mode = (searchParams.get('mode') ?? '').trim();
  const legacyToken = (searchParams.get('token') ?? '').trim();

  const isFirebaseLink = Boolean(oobCode && (!mode || mode === 'resetPassword'));

  const [checkingCode, setCheckingCode] = useState(isFirebaseLink);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [verifiedEmail, setVerifiedEmail] = useState<string | null>(null);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const confirmMismatch =
    confirmPassword.length > 0 && password !== confirmPassword;

  useEffect(() => {
    if (!isFirebaseLink) {
      setCheckingCode(false);
      return;
    }
    if (!firebaseAuth) {
      setCheckingCode(false);
      setCodeError('Firebase Authentication is not configured.');
      return;
    }

    let active = true;
    setCheckingCode(true);
    verifyPasswordResetCode(firebaseAuth, oobCode)
      .then((email) => {
        if (!active) return;
        setVerifiedEmail(email);
        setCodeError(null);
      })
      .catch((err) => {
        if (!active) return;
        setCodeError(formatFirebaseAuthError(err));
      })
      .finally(() => {
        if (active) setCheckingCode(false);
      });

    return () => {
      active = false;
    };
  }, [isFirebaseLink, oobCode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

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
      if (isFirebaseLink) {
        if (!firebaseAuth) {
          throw new Error('Firebase Authentication is not configured.');
        }
        await confirmPasswordReset(firebaseAuth, oobCode, password);
        setSuccessMessage(
          'Your password has been reset. Please sign in with your new password.'
        );
      } else if (legacyToken) {
        const res = await resetPasswordWithToken({
          token: legacyToken,
          password,
        });
        setSuccessMessage(
          res.message ||
            'Your password has been reset. Please sign in with your new password.'
        );
      } else {
        setError('Missing password reset code. Please request a new link.');
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError(formatFirebaseAuthError(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCardLayout
      icon={<KeyRound className="h-5 w-5" aria-hidden="true" />}
      title="Reset Password"
      subtitle={
        verifiedEmail
          ? `Choose a strong new password for ${verifiedEmail}.`
          : 'Choose a strong new password for your GameVerseX account.'
      }
    >
      {checkingCode ? (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-[#050507] p-4 text-xs text-gray-200"
        >
          <Loader2 className="h-4 w-4 animate-spin text-white" aria-hidden="true" />
          <span>Validating reset link...</span>
        </div>
      ) : (!isFirebaseLink && !legacyToken) || codeError ? (
        <div className="space-y-4">
          <AuthAlert variant="error">
            <strong>Missing or Invalid Reset Link.</strong>{' '}
            {codeError ||
              'This page requires a valid password reset link from your email.'}
          </AuthAlert>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/forgot-password"
              className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-black transition hover:bg-[#e5e5e5]"
            >
              Request a New Link
            </Link>
            <Link
              to="/signin"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#050507] px-4 py-2 text-xs font-medium text-gray-200 transition hover:border-white/25 hover:text-white"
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
            className="inline-flex rounded-lg bg-white px-4 py-2 text-xs font-semibold text-black transition hover:bg-[#e5e5e5]"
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
                className="w-full rounded-lg border border-white/12 bg-[#050507] py-2 pl-3 pr-10 text-xs sm:text-[13px] text-white placeholder:text-gray-500 transition focus:border-white/55 focus:outline-none focus-visible:ring-1 focus-visible:ring-white/40 disabled:opacity-60"
                required
              />
              <button
                type="button"
                disabled={submitting}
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
                className={`w-full rounded-lg border bg-[#050507] py-2 pl-3 pr-10 text-xs sm:text-[13px] text-white placeholder:text-gray-500 transition focus:outline-none focus-visible:ring-1 disabled:opacity-60 ${
                  confirmMismatch
                    ? 'border-rose-500/60 focus:border-rose-400 focus-visible:ring-rose-400'
                    : 'border-white/12 focus:border-white/55 focus-visible:ring-white/40'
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
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-white py-2.5 text-xs font-semibold text-black transition hover:bg-[#e5e5e5] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting && (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            )}
            <span>{submitting ? 'Resetting...' : 'Reset Password'}</span>
          </button>

          <Link
            to="/signin"
            className="inline-flex items-center justify-center gap-1.5 rounded text-xs font-medium text-gray-400 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Sign In</span>
          </Link>
        </form>
      )}
    </AuthCardLayout>
  );
};
