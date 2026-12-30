import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Loader2, MailCheck } from 'lucide-react';
import {
  AuthAlert,
  AuthCardLayout,
} from '../../components/auth/AuthCardLayout';
import { ApiError } from '../../config/api';
import { useAuth } from '../../context/AuthContext';
import {
  resendVerificationEmail,
  verifyEmailToken,
} from '../../services/authApi';

export const VerifyEmailPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = (searchParams.get('token') ?? '').trim();
  const { isAuthenticated, refreshUser } = useAuth();

  // Prevent React 19 StrictMode double-mount from submitting a single-use token twice
  const attemptedTokenRef = useRef<string | null>(null);

  const [status, setStatus] = useState<
    'idle' | 'verifying' | 'success' | 'error'
  >(token ? 'verifying' : 'idle');
  const [verifyMessage, setVerifyMessage] = useState<string>('');

  const [resending, setResending] = useState(false);
  const [resendFeedback, setResendFeedback] = useState<{
    variant: 'success' | 'warning' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!token) {
      setStatus('idle');
      return;
    }
    if (attemptedTokenRef.current === token) {
      return;
    }
    attemptedTokenRef.current = token;

    let active = true;
    setStatus('verifying');
    setVerifyMessage('');

    verifyEmailToken(token)
      .then(async (res) => {
        if (!active) return;
        setStatus('success');
        setVerifyMessage(
          res.message || 'Your email address has been verified.'
        );
        if (isAuthenticated) {
          await refreshUser().catch(() => null);
        }
      })
      .catch((err) => {
        if (!active) return;
        setStatus('error');
        setVerifyMessage(
          err instanceof ApiError
            ? err.message
            : 'Unable to verify this email link. It may have expired or already been used.'
        );
      });

    return () => {
      active = false;
    };
  }, [token, isAuthenticated, refreshUser]);

  const handleResend = async () => {
    if (resending) return;
    setResending(true);
    setResendFeedback(null);

    try {
      const res = await resendVerificationEmail();
      if (res.delivered) {
        setResendFeedback({
          variant: 'success',
          message:
            res.message ||
            'A new verification email has been sent. Please check your inbox and spam folder.',
        });
      } else if (!res.configured) {
        setResendFeedback({
          variant: 'warning',
          message:
            'Email delivery is currently unavailable on the server. Please try again once email service is configured.',
        });
      } else {
        setResendFeedback({
          variant: 'error',
          message:
            res.message ||
            'Could not deliver the verification email right now. Please try again later.',
        });
      }
    } catch (err) {
      setResendFeedback({
        variant: 'error',
        message:
          err instanceof ApiError
            ? err.message
            : 'Unable to resend verification email right now.',
      });
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthCardLayout
      icon={<MailCheck className="h-5 w-5" aria-hidden="true" />}
      title="Email Verification"
      subtitle="Confirm your email address to complete your GameVerseX account setup."
    >
      <div className="space-y-4">
        {status === 'verifying' && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-[#101216] p-4 text-xs text-gray-200"
          >
            <Loader2
              className="h-4 w-4 animate-spin text-[#18a0fb]"
              aria-hidden="true"
            />
            <span>Verifying your email address...</span>
          </div>
        )}

        {status === 'success' && (
          <>
            <AuthAlert variant="success">{verifyMessage}</AuthAlert>
            <div className="flex flex-wrap gap-2.5">
              <Link
                to={isAuthenticated ? '/profile' : '/signin'}
                className="rounded-lg bg-[#18a0fb] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#35b2ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
              >
                {isAuthenticated ? 'Go to Profile' : 'Sign In'}
              </Link>
              <Link
                to="/"
                className="rounded-lg border border-white/15 bg-[#101216] px-4 py-2 text-xs font-medium text-gray-200 transition hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
              >
                Home
              </Link>
            </div>
          </>
        )}

        {status === 'error' && (
          <AuthAlert variant="error">{verifyMessage}</AuthAlert>
        )}

        {status === 'idle' && (
          <AuthAlert variant="warning">
            No verification token was provided in this link. Open the
            verification link from your email or request a new one below.
          </AuthAlert>
        )}

        {resendFeedback && (
          <AuthAlert variant={resendFeedback.variant}>
            {resendFeedback.message}
          </AuthAlert>
        )}

        {(status === 'error' || status === 'idle') && (
          <div className="flex flex-wrap items-center gap-2.5">
            {isAuthenticated ? (
              <button
                type="button"
                disabled={resending}
                onClick={() => void handleResend()}
                className="inline-flex items-center gap-2 rounded-lg bg-[#18a0fb] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#35b2ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {resending && (
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    aria-hidden="true"
                  />
                )}
                <span>
                  {resending ? 'Sending...' : 'Resend Verification Email'}
                </span>
              </button>
            ) : (
              <Link
                to="/signin"
                className="rounded-lg bg-[#18a0fb] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#35b2ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
              >
                Sign In to Resend
              </Link>
            )}
            <Link
              to="/"
              className="rounded-lg border border-white/15 bg-[#101216] px-4 py-2 text-xs font-medium text-gray-200 transition hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
            >
              Back to Home
            </Link>
          </div>
        )}
      </div>
    </AuthCardLayout>
  );
};
