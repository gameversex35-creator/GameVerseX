import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Info,
  X,
} from 'lucide-react';

interface AuthCardLayoutProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

/**
 * Dedicated authentication layout without AppShell sidebar or dashboard navigation.
 * Uses the established GameVerseX dark design tokens with subtle restrained accents.
 */
export const AuthCardLayout: React.FC<AuthCardLayoutProps> = ({
  icon,
  title,
  subtitle,
  children,
  footer,
}) => {
  return (
    <div className="relative flex min-h-dvh flex-col bg-[#0d0f12] text-gray-100">
      {/* Subtle top blue ambient glow (restrained, no harsh neon) */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(24,160,251,0.12),transparent_65%)]"
        aria-hidden="true"
      />

      {/* Minimal Top Brand Bar */}
      <header className="relative z-10 flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 rounded-md text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#0d0f12] shadow-xs">
            <svg
              viewBox="0 0 24 24"
              className="h-4.5 w-4.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="7" />
              <circle cx="12" cy="12" r="2.2" fill="currentColor" />
              <line x1="12" y1="5" x2="12" y2="9.5" />
              <line x1="6.5" y1="15.5" x2="10" y2="13.5" />
              <line x1="17.5" y1="15.5" x2="14" y2="13.5" />
            </svg>
          </span>
          <span className="text-[15px] font-extrabold tracking-wide uppercase">
            GAMEVERSE
          </span>
        </Link>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#161920]/80 px-3 py-1.5 text-xs font-medium text-gray-300 transition hover:border-white/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
      </header>

      {/* Centered Card Canvas */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
        <div className="w-full max-w-md">
          <div className="rounded-2xl border border-white/10 bg-[#161920] p-6 shadow-2xl sm:p-7">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#18a0fb]/25 bg-[#18a0fb]/12 text-[#38bdf8]">
                {icon}
              </span>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight text-white">
                  {title}
                </h1>
                <p className="mt-0.5 text-xs leading-relaxed text-gray-400">
                  {subtitle}
                </p>
              </div>
            </div>

            <div className="mt-6">{children}</div>
          </div>

          {footer ? (
            <div className="mt-5 text-center text-xs text-gray-500">
              {footer}
            </div>
          ) : (
            <p className="mt-5 text-center text-[11px] text-gray-500">
              One account across GameVerseX Discovery, Game Guide Hub, Plugin
              Store, and Marketplace.
            </p>
          )}
        </div>
      </main>
    </div>
  );
};

interface AuthAlertProps {
  variant: 'error' | 'success' | 'warning' | 'info';
  children: React.ReactNode;
}

const ALERT_STYLES: Record<
  AuthAlertProps['variant'],
  { box: string; icon: React.ReactNode; role: 'alert' | 'status' }
> = {
  error: {
    box: 'border-rose-500/30 bg-rose-500/10 text-rose-200',
    icon: (
      <AlertTriangle
        className="mt-0.5 h-4 w-4 shrink-0 text-rose-400"
        aria-hidden="true"
      />
    ),
    role: 'alert',
  },
  warning: {
    box: 'border-amber-500/30 bg-amber-500/10 text-amber-200',
    icon: (
      <AlertTriangle
        className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
        aria-hidden="true"
      />
    ),
    role: 'alert',
  },
  success: {
    box: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200',
    icon: (
      <CheckCircle2
        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
        aria-hidden="true"
      />
    ),
    role: 'status',
  },
  info: {
    box: 'border-[#18a0fb]/30 bg-[#18a0fb]/10 text-[#cfeaff]',
    icon: (
      <Info
        className="mt-0.5 h-4 w-4 shrink-0 text-[#38bdf8]"
        aria-hidden="true"
      />
    ),
    role: 'status',
  },
};

export const AuthAlert: React.FC<AuthAlertProps> = ({ variant, children }) => {
  const style = ALERT_STYLES[variant];
  return (
    <div
      role={style.role}
      aria-live={style.role === 'alert' ? 'assertive' : 'polite'}
      className={`flex items-start gap-2.5 rounded-lg border p-3 text-xs leading-relaxed ${style.box}`}
    >
      {style.icon}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
};

export function evaluatePasswordRules(password: string) {
  return [
    {
      id: 'length',
      label: '8 to 128 characters',
      met: password.length >= 8 && password.length <= 128,
    },
    {
      id: 'letter',
      label: 'At least one letter (A–Z)',
      met: /[A-Za-z]/.test(password),
    },
    {
      id: 'number',
      label: 'At least one number (0–9)',
      met: /[0-9]/.test(password),
    },
  ];
}

export function isPasswordStrongEnough(password: string): boolean {
  return evaluatePasswordRules(password).every((rule) => rule.met);
}

export const PasswordRequirements: React.FC<{ password: string }> = ({
  password,
}) => {
  const rules = evaluatePasswordRules(password);
  return (
    <ul
      className="mt-2 space-y-1 rounded-lg border border-white/8 bg-[#101216] px-3 py-2 text-[11px]"
      aria-label="Password requirements"
    >
      {rules.map((rule) => (
        <li
          key={rule.id}
          className={`flex items-center gap-1.5 transition ${
            password.length === 0
              ? 'text-gray-400'
              : rule.met
                ? 'text-emerald-300'
                : 'text-gray-400'
          }`}
        >
          {password.length > 0 && rule.met ? (
            <Check
              className="h-3.5 w-3.5 shrink-0 text-emerald-400"
              aria-hidden="true"
            />
          ) : password.length > 0 && !rule.met ? (
            <X
              className="h-3.5 w-3.5 shrink-0 text-rose-400"
              aria-hidden="true"
            />
          ) : (
            <span
              className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-gray-600 mx-1"
              aria-hidden="true"
            />
          )}
          <span>{rule.label}</span>
        </li>
      ))}
    </ul>
  );
};
