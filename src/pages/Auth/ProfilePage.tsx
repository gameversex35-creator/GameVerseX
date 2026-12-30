import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  LogOut,
  MailCheck,
  ShieldCheck,
  UserCircle2,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { ApiError, resolveMediaUrl } from '../../config/api';
import { useAuth } from '../../context/AuthContext';
import { resendVerificationEmail } from '../../services/authApi';

export const ProfilePage: React.FC = () => {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [resendingEmail, setResendingEmail] = useState(false);
  const [verifyNotice, setVerifyNotice] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName);
      setBio(user.bio ?? '');
    }
  }, [user]);

  if (!user) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedMessage(null);
    setSaving(true);

    try {
      await updateProfile({
        displayName: displayName.trim(),
        bio: bio.trim(),
      });
      setSavedMessage('Profile updated.');
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to update profile right now.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  const handleResendVerification = async () => {
    setResendingEmail(true);
    setVerifyNotice(null);
    try {
      const res = await resendVerificationEmail();
      setVerifyNotice(res.message);
    } catch (err) {
      setVerifyNotice(
        err instanceof ApiError
          ? err.message
          : 'Unable to send verification email right now.'
      );
    } finally {
      setResendingEmail(false);
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="rounded-2xl border border-white/8 bg-[#161920] p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5">
              {user.profileImage ? (
                <img
                  src={resolveMediaUrl(user.profileImage)}
                  alt={user.displayName}
                  className="h-14 w-14 rounded-full border border-white/15 object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/15 bg-[#1f2530] text-[#38bdf8]">
                  <UserCircle2 className="h-8 w-8" />
                </div>
              )}
              <div>
                <h1 className="text-lg font-bold text-white">
                  {user.displayName}
                </h1>
                <p className="text-xs text-gray-400">
                  @{user.username} · {user.email}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#18a0fb]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#38bdf8]">
                    <ShieldCheck className="h-3 w-3" />
                    <span>{user.role}</span>
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                      user.isEmailVerified
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-amber-500/15 text-amber-300'
                    }`}
                  >
                    <MailCheck className="h-3 w-3" />
                    <span>
                      {user.isEmailVerified
                        ? 'Email Verified'
                        : 'Email Unverified'}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#1e222a] px-3.5 py-2 text-xs font-semibold text-gray-200 transition hover:border-white/30 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {!user.isEmailVerified && (
          <div className="rounded-2xl border border-amber-400/25 bg-amber-500/8 p-4 text-xs text-amber-100">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p>
                Your email address has not been verified yet. Verify your email
                to secure your account.
              </p>
              <button
                type="button"
                disabled={resendingEmail}
                onClick={() => void handleResendVerification()}
                className="shrink-0 rounded-lg border border-amber-400/35 bg-amber-500/20 px-3 py-1.5 font-semibold text-white hover:bg-amber-500/30 disabled:opacity-60"
              >
                {resendingEmail ? 'Sending...' : 'Resend Verification Email'}
              </button>
            </div>
            {verifyNotice && (
              <p className="mt-2 text-[11px] text-amber-200">{verifyNotice}</p>
            )}
          </div>
        )}

        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-white/8 bg-[#161920] p-5 space-y-4"
        >
          <h2 className="text-sm font-bold text-white">Profile Settings</h2>

          <div>
            <label
              htmlFor="profile-displayname"
              className="mb-1.5 block text-xs font-semibold text-gray-200"
            >
              Display Name
            </label>
            <input
              id="profile-displayname"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={64}
              disabled={saving}
              className="w-full rounded-lg border border-white/12 bg-[#101216] px-3 py-2 text-xs sm:text-[13px] text-white focus:border-[#18a0fb] focus:outline-none"
              required
            />
          </div>

          <div>
            <label
              htmlFor="profile-bio"
              className="mb-1.5 block text-xs font-semibold text-gray-200"
            >
              Bio
            </label>
            <textarea
              id="profile-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={500}
              placeholder="Tell the GameVerseX community what you play or create..."
              disabled={saving}
              className="w-full rounded-lg border border-white/12 bg-[#101216] px-3 py-2 text-xs sm:text-[13px] text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {savedMessage && (
            <div className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>{savedMessage}</span>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#18a0fb] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#35b2ff] disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
};
