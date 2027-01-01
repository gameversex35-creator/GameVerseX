import type { ReactNode } from 'react';

export interface SectionHeadingProps {
  kicker?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function SectionHeading({
  kicker,
  title,
  description,
  action,
  className = '',
}: SectionHeadingProps) {
  return (
    <div
      className={`flex flex-col gap-4 md:flex-row md:items-end md:justify-between ${className}`}
    >
      <div className="max-w-2xl">
        {kicker ? (
          <p className="mb-2 text-xs font-medium tracking-[0.06em] text-white">
            {kicker}
          </p>
        ) : null}
        <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          {title}
        </h2>
        {description ? (
          <p className="mt-3 text-[15px] leading-relaxed text-[#b8b8b8] sm:text-base">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
