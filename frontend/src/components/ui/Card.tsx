import type { ReactNode } from "react";

import { cx } from "../../lib/cx";

interface CardProps {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}

export function Card({
  title,
  description,
  actions,
  children,
  className,
  contentClassName,
}: CardProps) {
  const hasHeader = Boolean(title || description || actions);

  return (
    <section
      className={cx(
        "group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition-shadow duration-300 hover:shadow-card-hover",
        className,
      )}
    >
      {hasHeader && (
        <div className="relative flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-slate-50/90 via-white to-white px-5 py-4">
          <span
            className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-accent-400/70 via-indigo-400/25 to-transparent"
            aria-hidden="true"
          />
          <div className="min-w-0">
            {title && (
              <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <span
                  className="h-3.5 w-1 shrink-0 rounded-full bg-gradient-to-b from-accent-400 to-indigo-500"
                  aria-hidden="true"
                />
                <span className="min-w-0">{title}</span>
              </h2>
            )}
            {description && (
              <p className="mt-1 pl-3 text-xs leading-relaxed text-slate-500">
                {description}
              </p>
            )}
          </div>
          {actions && (
            <div className="flex shrink-0 items-center gap-2">{actions}</div>
          )}
        </div>
      )}
      <div className={contentClassName ?? "p-5"}>{children}</div>
    </section>
  );
}
