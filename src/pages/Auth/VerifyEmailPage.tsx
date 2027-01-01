import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { applyActionCode } from 'firebase/auth';
import { Loader2, MailCheck } from 'lucide-react';
import {
  AuthAlert,
  AuthCardLayout,
} from '../../components/auth/AuthCardLayout';
import { ApiError } from '../../config/api';
import { firebaseAuth } from '../../config/firebase';
import { formatFirebaseAuthError, useAuth } from '../../context/AuthContext';
import {
  resendVerificationEmail,
  verifyEmailToken,
} from '../../services/authApi';

export const VerifyEmailPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const oobCode = (searchParams.get('oobCode') ?? '').trim();
  const mode = (searchParams.get('mode') ?? '').trim();
  const legacyToken = (searchParams.get('token') ?? '').trim();

  const {
    authMode,
    firebaseUser,
    isAuthenticated,
    refreshUser,
    resendFirebaseVerification,
    retryProfileSync,
  } = useAuth();

  const attemptedKeyRef = useRef<string | null>(null);

  const hasAction = Boolean(oobCode && (!mode || mode === 'verifyEmail')) || Boolean(legacyToken);
  const [status, setStatus] = useState<'idle' | 'verifying' | 'success' | 'error'>(
    hasAction ? 'verifying' : 'idle'
  );
  const [verifyMessage, setVerifyMessage] = useState<string>('');
  const [resending, setResending] = useState(false);
  const [cooldownSec, setCooldownSec] = useState(0);
  const [resendFeedback, setResendFeedback] = useState<{
    variant: 'success' | 'warning' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (cooldownSec <= 0) return;
    const timer = window.setTimeout(() => setCooldownSec((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldownSec]);

  useEffect(() => {
    if (oobCode && (!mode || mode === 'verifyEmail')) {
      const key = `fb:${oobCode}`;
      if (attemptedKeyRef.current === key) return;
      attemptedKeyRef.current = key;

      if (!firebaseAuth) {
        setStatus('error');
        setVerifyMessage('Firebase Authentication is not configured.');
        return;
      }

      let active = true;
      setStatus('verifying');
      applyActionCode(firebaseAuth, oobCode)
        .then(async () => {
          if (!active) return;
          if (firebaseAuth?.currentUser) {
            await retryProfileSync({ forceRefreshToken: true });
          }
          setStatus('success');
          setVerifyMessage(
            firebaseAuth?.currentUser
              ? 'Your email has been verified and your GameVerseX profile is ready.'
              : 'Your email has been verified. Please sign in to continue.'
          );
        })
        .catch((err) => {
          if (!active) return;
          setStatus('error');
          setVerifyMessage(formatFirebaseAuthError(err));
        });

      return () => {
        active = false;
      };
    }

    if (legacyToken) {
      const key = `legacy:${legacyToken}`;
      if (attemptedKeyRef.current === key) return;
      attemptedKeyRef.current = key;

      let active = true;
      setStatus('verifying');
      verifyEmailToken(legacyToken)
        .then(async (res) => {
          if (!active) return;
          setStatus('success');
          setVerifyMessage(res.message || 'Your email address has been verified.');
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
    }

    setStatus('idle');
  }, [oobCode, mode, legacyToken, isAuthenticated, refreshUser, retryProfileSync]);

  const handleResend = async () => {
    if (resending || cooldownSec > 0) return;
    setResending(true);
    setResendFeedback(null);

    try {
      if (authMode === 'firebase' || firebaseUser) {
        await resendFirebaseVerification();
        setCooldownSec(45);
        setResendFeedback({
          variant: 'success',
          message:
            'A new verification email has been sent. Please check your inbox and spam folder.',
        });
      } else {
        const res = await resendVerificationEmail();
        setCooldownSec(45);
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
              'Email delivery is currently unavailable on the server. Please try again later.',
          });
        } else {
          setResendFeedback({
            variant: 'error',
            message:
              res.message ||
              'Could not deliver the verification email right now.',
          });
        }
      }
    } catch (err) {
      setResendFeedback({
        variant: 'error',
        message: formatFirebaseAuthError(err),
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
            className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-[#050507] p-4 text-xs text-gray-200"
          >
            <Loader2
              className="h-4 w-4 animate-spin text-white"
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
                className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-black transition hover:bg-[#e5e5e5]"
              >
                {isAuthenticated ? 'Go to Profile' : 'Sign In'}
              </Link>
              <Link
                to="/"
                className="rounded-lg border border-white/15 bg-[#050507] px-4 py-2 text-xs font-medium text-gray-200 transition hover:border-white/25 hover:text-white"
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
            No verification code was provided in this link. Open the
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
            {isAuthenticated || firebaseUser ? (
              <button
                type="button"
                disabled={resending || cooldownSec > 0}
                onClick={() => void handleResend()}
                className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-black transition hover:bg-[#e5e5e5] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {resending && (
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    aria-hidden="true"
                  />
                )}
                <span>
                  {resending
                    ? 'Sending...'
                    : cooldownSec > 0
                      ? `Resend in ${cooldownSec}s`
                      : 'Resend Verification Email'}
                </span>
              </button>
            ) : (
              <Link
                to="/signin"
                className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-black transition hover:bg-[#e5e5e5]"
              >
                Sign In to Resend
              </Link>
            )}
            <Link
              to="/"
              className="rounded-lg border border-white/15 bg-[#050507] px-4 py-2 text-xs font-medium text-gray-200 transition hover:border-white/25 hover:text-white"
            >
              Back to Home
            </Link>
          </div>
        )}
      </div>
    </AuthCardLayout>
  );
};
