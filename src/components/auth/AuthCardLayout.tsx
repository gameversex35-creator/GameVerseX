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
import { GameVerseXLogoMark } from '../layout/Header';

interface AuthCardLayoutProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

/**
 * Dedicated authentication layout matching the monochrome obsidian-chrome UI system.
 */
export const AuthCardLayout: React.FC<AuthCardLayoutProps> = ({
  icon,
  title,
  subtitle,
  children,
  footer,
}) => {
  return (
    <div className="relative flex min-h-dvh flex-col bg-black text-white">
      <div className="gvx-grain" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[460px] bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.08),transparent_65%)]"
        aria-hidden="true"
      />

      {/* Minimal Top Brand Bar */}
      <header className="relative z-10 mx-auto flex h-[72px] w-full max-w-[1600px] items-center justify-between px-4 sm:px-6 lg:px-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 rounded-md text-[15.5px] font-semibold tracking-[-0.03em] text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        >
          <GameVerseXLogoMark className="h-[22px] w-[22px] text-white" />
          <span>
            GameVerse<span className="font-normal text-[#9a9a9a]">X</span>
          </span>
        </Link>

        <Link
          to="/"
          className="gvx-btn gvx-btn-ghost h-9 px-3.5 text-xs"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
      </header>

      {/* Centered Card Canvas */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
        <div className="gvx-appear gvx-appear--soft w-full max-w-md" style={{ '--d': '0.06s' } as React.CSSProperties}>
          <div className="rounded-2xl border border-white/16 bg-[#0a0a0a]/95 p-6 shadow-2xl backdrop-blur-xl sm:p-7">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/16 bg-white/6 text-white">
                {icon}
              </span>
              <div className="min-w-0">
                <h1 className="text-lg font-medium tracking-[-0.03em] text-white">
                  {title}
                </h1>
                <p className="mt-0.5 text-xs leading-relaxed text-[#9a9a9a]">
                  {subtitle}
                </p>
              </div>
            </div>

            <div className="mt-6">{children}</div>
          </div>

          {footer ? (
            <div className="mt-5 text-center text-xs text-[#9a9a9a]">
              {footer}
            </div>
          ) : (
            <p className="mt-5 text-center text-[11px] text-[#767676]">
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
    box: 'border-white/20 bg-white/8 text-gray-100',
    icon: (
      <Info
        className="mt-0.5 h-4 w-4 shrink-0 text-white"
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
      className="mt-2 space-y-1 rounded-lg border border-white/10 bg-[#050507] px-3 py-2 text-[11px]"
      aria-label="Password requirements"
    >
      {rules.map((rule) => (
        <li
          key={rule.id}
          className={`flex items-center gap-1.5 transition ${
            password.length === 0
              ? 'text-[#9a9a9a]'
              : rule.met
                ? 'text-emerald-300'
                : 'text-[#9a9a9a]'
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
              className="mx-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-gray-600"
              aria-hidden="true"
            />
          )}
          <span>{rule.label}</span>
        </li>
      ))}
    </ul>
  );
};
