import type { ReactNode } from "react";

import { cx } from "../../lib/cx";

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cx(
        "relative flex flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-200 bg-gradient-to-br from-slate-50/80 via-white to-accent-50/30 px-6 py-10 text-center",
        className,
      )}
    >
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-accent-400/10 blur-2xl"
        aria-hidden="true"
      />
      {icon && (
        <div className="relative mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-white text-accent-600 shadow-sm ring-1 ring-slate-200/80">
          {icon}
        </div>
      )}
      <p className="relative text-sm font-semibold text-slate-900">{title}</p>
      {description && (
        <p className="relative mt-1 max-w-md text-sm leading-relaxed text-slate-500">
          {description}
        </p>
      )}
      {action && <div className="relative mt-4">{action}</div>}
    </div>
  );
}
