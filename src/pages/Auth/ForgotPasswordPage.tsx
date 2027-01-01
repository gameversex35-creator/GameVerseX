import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { sendPasswordResetEmail } from 'firebase/auth';
import { ArrowLeft, KeyRound, Loader2 } from 'lucide-react';
import {
  AuthAlert,
  AuthCardLayout,
} from '../../components/auth/AuthCardLayout';
import { requireFirebaseAuth } from '../../config/firebase';
import { formatFirebaseAuthError } from '../../context/AuthContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [cooldownSec, setCooldownSec] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  useEffect(() => {
    if (cooldownSec <= 0) return;
    const timer = window.setTimeout(() => setCooldownSec((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldownSec]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || cooldownSec > 0) return;
    setError(null);
    setSubmittedMessage(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const auth = requireFirebaseAuth();
      await sendPasswordResetEmail(auth, normalizedEmail, {
        url: `${window.location.origin}/reset-password`,
        handleCodeInApp: false,
      });
      setCooldownSec(45);
      setSubmittedMessage(
        'If an account exists for that email address, a password reset link has been sent.'
      );
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code ?? '')
          : '';
      // Avoid enumerating whether an account exists
      if (code === 'auth/user-not-found') {
        setCooldownSec(45);
        setSubmittedMessage(
          'If an account exists for that email address, a password reset link has been sent.'
        );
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
      title="Forgot Password"
      subtitle="Enter your email address to receive a single-use password reset link."
    >
      {submittedMessage ? (
        <div className="space-y-4">
          <AuthAlert variant="success">
            <p>{submittedMessage}</p>
            <p className="mt-1.5 text-[11px] text-emerald-100/80">
              Please check your inbox and spam/junk folder.
            </p>
          </AuthAlert>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/signin"
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-black transition hover:bg-[#e5e5e5]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div>
            <label
              htmlFor="forgot-email"
              className="mb-1.5 block text-xs font-semibold text-gray-200"
            >
              Email Address
            </label>
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              disabled={submitting}
              className="w-full rounded-lg border border-white/12 bg-[#050507] px-3 py-2 text-xs sm:text-[13px] text-white placeholder:text-gray-500 transition focus:border-white/55 focus:outline-none focus-visible:ring-1 focus-visible:ring-white/40 disabled:opacity-60"
              required
            />
          </div>

          {error && <AuthAlert variant="error">{error}</AuthAlert>}

          <button
            type="submit"
            disabled={submitting || cooldownSec > 0}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-white py-2.5 text-xs font-semibold text-black transition hover:bg-[#e5e5e5] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting && (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            )}
            <span>
              {submitting
                ? 'Sending...'
                : cooldownSec > 0
                  ? `Wait ${cooldownSec}s`
                  : 'Send Reset Link'}
            </span>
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
