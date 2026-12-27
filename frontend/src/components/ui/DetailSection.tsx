import type { ReactNode } from "react";

import { cx } from "../../lib/cx";

interface DetailSectionProps {
  id: string;
  title: string;
  description?: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * Consistent section frame for detail drawers. The gradient tick mirrors the
 * card headers so a drawer reads like a stack of related panels.
 */
export function DetailSection({
  id,
  title,
  description,
  aside,
  children,
  className,
}: DetailSectionProps) {
  return (
    <section aria-labelledby={id} className={cx("space-y-3", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3
          id={id}
          className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500"
        >
          <span
            className="h-3.5 w-1 shrink-0 rounded-full bg-gradient-to-b from-accent-400 to-indigo-500"
            aria-hidden="true"
          />
          {title}
        </h3>
        {aside && (
          <div className="text-xs leading-relaxed text-slate-500">{aside}</div>
        )}
      </div>
      {description && (
        <p className="text-xs leading-relaxed text-slate-500">{description}</p>
      )}
      {children}
    </section>
  );
}

interface DetailSubsectionProps {
  id: string;
  title: string;
  description?: ReactNode;
  children: ReactNode;
}

export function DetailSubsection({
  id,
  title,
  description,
  children,
}: DetailSubsectionProps) {
  return (
    <div className="rounded-xl border border-slate-200/70 bg-slate-50/50 p-4">
      <h4
        id={id}
        className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-600"
      >
        <span
          className="h-1.5 w-1.5 rounded-full bg-accent-400"
          aria-hidden="true"
        />
        {title}
      </h4>
      {description && (
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          {description}
        </p>
      )}
      {children}
    </div>
  );
}

interface DetailMetadataProps {
  children: ReactNode;
  className?: string;
}

export function DetailMetadata({ children, className }: DetailMetadataProps) {
  return (
    <dl
      className={cx(
        "grid gap-x-5 gap-y-4 rounded-xl border border-slate-200/70 bg-gradient-to-br from-slate-50/80 via-white to-white p-4 sm:grid-cols-2",
        className,
      )}
    >
      {children}
    </dl>
  );
}
