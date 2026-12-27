import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  eyebrow?: string;
  actions?: ReactNode;
}

export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
}: PageHeaderProps) {
  return (
    <div className="relative mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <div className="flex items-center gap-2">
            <span
              className="h-1.5 w-1.5 rounded-full bg-accent-500 shadow-[0_0_0_4px_rgba(6,182,212,0.14)]"
              aria-hidden="true"
            />
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent-700">
              {eyebrow}
            </p>
          </div>
        )}
        <h1 className="text-balance mt-2 text-[1.75rem] font-semibold leading-tight tracking-tight text-slate-950 sm:text-[2rem]">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      )}
    </div>
  );
}
