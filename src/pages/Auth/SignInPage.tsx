import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpen,
  Compass,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Newspaper,
  Puzzle,
} from 'lucide-react';
import { GameVerseXLogoMark } from '../../components/layout/Header';
import { formatFirebaseAuthError, useAuth } from '../../context/AuthContext';
import './signInKeylight.css';

interface ShowcaseCard {
  quote: string;
  name: string;
  role: string;
  initials: string;
  tone: 'a' | 'b' | 'c' | 'd';
}

const SHOWCASE_CARDS: readonly ShowcaseCard[] = [
  {
    quote:
      'Browse live PC game catalogs, filter by genre and rating, and save favorites into your personal collection.',
    name: 'Game Discovery',
    role: 'Live RAWG catalogue',
    initials: 'GD',
    tone: 'a',
  },
  {
    quote:
      'Explore community maps, chapter walkthroughs, graphics optimization presets, and practical gameplay tips.',
    name: 'Guides Hub',
    role: 'Maps, levels & tips',
    initials: 'GH',
    tone: 'b',
  },
  {
    quote:
      'Find developer-submitted performance tools, overlays, and extensions reviewed for quality and safety.',
    name: 'Plugin Store',
    role: 'Verified creator tools',
    initials: 'PS',
    tone: 'c',
  },
  {
    quote:
      'Track gaming headlines from major publishers, official Steam patch notes, and upcoming PC releases in one feed.',
    name: 'News Hub',
    role: 'RSS, Steam & releases',
    initials: 'NH',
    tone: 'd',
  },
];

export const SignInPage: React.FC = () => {
  const {
    login,
    loginLegacy,
    loginWithGoogle,
    resendFirebaseVerification,
    retryProfileSync,
    isAuthenticated,
    needsEmailVerification,
    profileSyncError,
  } = useAuth();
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
  const [useLegacyMode, setUseLegacyMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendNotice, setResendNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const busy = submitting || googleSubmitting || resending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setResendNotice(null);

    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }

    setSubmitting(true);
    try {
      if (useLegacyMode) {
        await loginLegacy(email.trim(), password, rememberMe);
        navigate(redirectTarget, { replace: true });
      } else {
        const syncedUser = await login(email.trim(), password, rememberMe);
        if (syncedUser) {
          navigate(redirectTarget, { replace: true });
        }
      }
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (busy) return;
    setError(null);
    setResendNotice(null);
    setGoogleSubmitting(true);
    try {
      const syncedUser = await loginWithGoogle(rememberMe);
      if (syncedUser) {
        navigate(redirectTarget, { replace: true });
      }
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setGoogleSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    if (resending) return;
    setResending(true);
    setError(null);
    setResendNotice(null);
    try {
      await resendFirebaseVerification();
      setResendNotice(
        'Verification email sent. Please check your inbox and spam folder.'
      );
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="gvx-kl-shell">
      {/* ============================ BRAND PANEL (LEFT) ============================ */}
      <aside className="gvx-kl-brand" aria-label="About GameVerseX">
        <div className="gvx-kl-inset gvx-kl-brand-top">
          <Link to="/" className="gvx-kl-logo" aria-label="GameVerseX home">
            <span className="gvx-kl-logo-mark" aria-hidden="true">
              <GameVerseXLogoMark />
            </span>
            <span className="gvx-kl-logo-word">GameVerseX</span>
          </Link>
        </div>

        <div className="gvx-kl-brand-mid">
          <div className="gvx-kl-inset gvx-kl-hero">
            <h2 className="gvx-kl-hero-title">
              Play smarter. Explore without limits.
            </h2>
            <p className="gvx-kl-hero-copy">
              One account for Game Discovery, community guides, developer
              plugins, and real-time gaming news.
            </p>
          </div>

          <div className="gvx-kl-reel" aria-label="GameVerseX platform highlights">
            <div className="gvx-kl-reel-track">
              {[...SHOWCASE_CARDS, ...SHOWCASE_CARDS, ...SHOWCASE_CARDS].map(
                (card, idx) => (
                  <figure
                    key={`${card.name}-${idx}`}
                    className="gvx-kl-card"
                    aria-hidden={idx >= SHOWCASE_CARDS.length}
                  >
                    <blockquote className="gvx-kl-card-quote">
                      {card.quote}
                    </blockquote>
                    <figcaption className="gvx-kl-card-who">
                      <span className="gvx-kl-card-id">
                        <span className="gvx-kl-card-name">{card.name}</span>
                        <span className="gvx-kl-card-role">{card.role}</span>
                      </span>
                      <span
                        className={`gvx-kl-avatar gvx-kl-avatar--${card.tone}`}
                        aria-hidden="true"
                      >
                        {card.initials}
                      </span>
                    </figcaption>
                  </figure>
                )
              )}
            </div>
          </div>

          <div className="gvx-kl-inset gvx-kl-trust">
            <div className="gvx-kl-trust-rule">
              <span className="gvx-kl-trust-label">
                Everything connected inside
              </span>
            </div>
            <div className="gvx-kl-marks" aria-label="Platform sections">
              <span className="gvx-kl-mark">
                <Compass className="h-4 w-4" aria-hidden="true" />
                Discovery
              </span>
              <span className="gvx-kl-mark">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                Guides
              </span>
              <span className="gvx-kl-mark">
                <Puzzle className="h-4 w-4" aria-hidden="true" />
                Plugins
              </span>
              <span className="gvx-kl-mark">
                <Newspaper className="h-4 w-4" aria-hidden="true" />
                News Hub
              </span>
            </div>
          </div>
        </div>

        <div className="gvx-kl-inset gvx-kl-brand-bottom">
          <p className="gvx-kl-legal">
            © {new Date().getFullYear()} GameVerseX. All rights reserved.
          </p>
        </div>
      </aside>

      {/* ============================ AUTH PANEL (RIGHT) ============================ */}
      <main className="gvx-kl-auth">
        <div className="gvx-kl-auth-main">
          <section className="gvx-kl-panel" aria-labelledby="signin-title">
            <h1 className="gvx-kl-panel-title" id="signin-title">
              Hello again!
            </h1>
            <p className="gvx-kl-panel-sub">
              {useLegacyMode
                ? 'Sign in with your previous GameVerseX account.'
                : 'Sign in to carry on with GameVerseX.'}
            </p>

            {isAuthenticated ? (
              <div className="gvx-kl-form">
                <div className="gvx-kl-alert gvx-kl-alert--info" role="status">
                  <span>
                    You are already signed in to your GameVerseX account.
                  </span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    gap: '10px',
                    marginTop: '18px',
                    flexWrap: 'wrap',
                  }}
                >
                  <Link
                    to="/profile"
                    className="gvx-kl-cta"
                    style={{ marginTop: 0, flex: 1, textDecoration: 'none' }}
                  >
                    Go to Profile
                  </Link>
                  <Link to="/" className="gvx-kl-btn-secondary">
                    Home
                  </Link>
                </div>
              </div>
            ) : needsEmailVerification ? (
              <div className="gvx-kl-form">
                <div className="gvx-kl-alert gvx-kl-alert--info" role="status">
                  <span>
                    Please verify your email address before continuing. Open the
                    verification link sent to your inbox, then click{' '}
                    <strong>I&apos;ve verified</strong>.
                  </span>
                </div>
                {resendNotice && (
                  <div className="gvx-kl-alert gvx-kl-alert--info" role="status">
                    <span>{resendNotice}</span>
                  </div>
                )}
                {error && (
                  <div className="gvx-kl-alert" role="alert">
                    <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    marginTop: '18px',
                  }}
                >
                  <button
                    type="button"
                    className="gvx-kl-cta"
                    style={{ marginTop: 0 }}
                    disabled={busy}
                    onClick={async () => {
                      const synced = await retryProfileSync({
                        forceRefreshToken: true,
                      });
                      if (synced) navigate(redirectTarget, { replace: true });
                    }}
                  >
                    I&apos;ve verified — Continue
                  </button>
                  <button
                    type="button"
                    className="gvx-kl-btn-secondary"
                    disabled={busy}
                    onClick={() => void handleResendVerification()}
                  >
                    {resending ? 'Sending...' : 'Resend verification email'}
                  </button>
                </div>
              </div>
            ) : (
              <form
                className="gvx-kl-form"
                onSubmit={handleSubmit}
                noValidate
              >
                {!useLegacyMode && (
                  <>
                    <button
                      type="button"
                      className="gvx-kl-btn-secondary"
                      style={{ width: '100%', gap: '10px' }}
                      disabled={busy}
                      onClick={() => void handleGoogleSignIn()}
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

                    <div className="gvx-kl-or" role="separator">
                      <span>Or use email and password</span>
                    </div>
                  </>
                )}

                <div className="gvx-kl-field" style={!useLegacyMode ? { marginTop: '18px' } : undefined}>
                  <label className="gvx-kl-label" htmlFor="signin-email">
                    Email address
                  </label>
                  <div className="gvx-kl-control">
                    <Mail
                      className="gvx-kl-control-icon"
                      aria-hidden="true"
                    />
                    <input
                      className="gvx-kl-input"
                      id="signin-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      maxLength={254}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      disabled={busy}
                      required
                    />
                  </div>
                </div>

                <div className="gvx-kl-field">
                  <label className="gvx-kl-label" htmlFor="signin-password">
                    Password
                  </label>
                  <div className="gvx-kl-control">
                    <Lock
                      className="gvx-kl-control-icon"
                      aria-hidden="true"
                    />
                    <input
                      className="gvx-kl-input"
                      id="signin-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      maxLength={128}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      disabled={busy}
                      required
                    />
                    <button
                      className="gvx-kl-reveal"
                      type="button"
                      disabled={busy}
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      aria-pressed={showPassword}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="gvx-kl-row">
                  <label className="gvx-kl-check">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      disabled={busy}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <span className="gvx-kl-checkbox" aria-hidden="true">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    </span>
                    <span>Remember me</span>
                  </label>

                  <Link to="/forgot-password" className="gvx-kl-link-strong">
                    Forgot password?
                  </Link>
                </div>

                {(error || profileSyncError) && (
                  <div className="gvx-kl-alert" role="alert" aria-live="assertive">
                    <AlertTriangle
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{error || profileSyncError}</span>
                  </div>
                )}

                <button
                  className="gvx-kl-cta"
                  type="submit"
                  disabled={busy}
                >
                  {submitting && (
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                  )}
                  <span>
                    {submitting
                      ? 'Signing in...'
                      : useLegacyMode
                        ? 'Sign in with previous account'
                        : 'Sign in'}
                  </span>
                </button>

                <p className="gvx-kl-switch">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setError(null);
                      setUseLegacyMode((prev) => !prev);
                    }}
                    style={{
                      background: 'none',
                      border: 0,
                      padding: 0,
                      cursor: 'pointer',
                      fontSize: 'inherit',
                      fontWeight: 500,
                      color: '#4a4d54',
                      textDecoration: 'underline',
                      textUnderlineOffset: '3px',
                    }}
                  >
                    {useLegacyMode
                      ? 'Use Firebase sign-in instead'
                      : 'Existing GameVerseX account? Sign in with your previous account.'}
                  </button>
                </p>

                <div className="gvx-kl-or" role="separator">
                  <span>New to GameVerseX?</span>
                </div>

                <p className="gvx-kl-switch">
                  Don&apos;t have an account yet?{' '}
                  <Link to="/signup" state={{ from: fromLocation }}>
                    Create an account
                  </Link>
                </p>
              </form>
            )}
          </section>
        </div>

        <nav className="gvx-kl-foot" aria-label="Navigation">
          <Link to="/">Home</Link>
          <Link to="/discovery">Discovery</Link>
          <Link to="/guides">Guides</Link>
          <Link to="/news-hub">News Hub</Link>
        </nav>
      </main>
    </div>
  );
};
