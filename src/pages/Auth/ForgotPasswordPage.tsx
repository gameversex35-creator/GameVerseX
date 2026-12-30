import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, KeyRound, Loader2 } from 'lucide-react';
import {
  AuthAlert,
  AuthCardLayout,
} from '../../components/auth/AuthCardLayout';
import { ApiError } from '../../config/api';
import { requestPasswordReset } from '../../services/authApi';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmittedMessage(null);

    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await requestPasswordReset(email.trim().toLowerCase());
      setSubmittedMessage(
        res.message ||
          'If an account exists for that email address, a password reset link has been sent.'
      );
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to process password reset request right now.'
      );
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
              Please check your inbox and spam/junk folder. Reset links expire
              after 1 hour.
            </p>
          </AuthAlert>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/signin"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#18a0fb] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#35b2ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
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
              className="w-full rounded-lg border border-white/12 bg-[#101216] px-3 py-2 text-xs sm:text-[13px] text-white placeholder:text-gray-500 transition focus:border-[#18a0fb] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#18a0fb] disabled:opacity-60"
              required
            />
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
            <span>{submitting ? 'Sending...' : 'Send Reset Link'}</span>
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
