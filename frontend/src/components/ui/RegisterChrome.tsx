import type { ReactNode } from "react";

import { cx } from "../../lib/cx";
import { AlertCircleIcon, SparkIcon } from "./icons";

export type RegisterStatusState = "loading" | "error" | "ready";

interface RegisterStatusProps {
  state: RegisterStatusState;
  children: ReactNode;
}

const statusDotClasses: Record<RegisterStatusState, string> = {
  loading: "bg-accent-500 animate-pulse",
  error: "bg-red-500",
  ready: "bg-emerald-500",
};

/**
 * Live status line shared by the registers. The dot gives the line a clear
 * state signal without changing the announced text.
 */
export function RegisterStatus({ state, children }: RegisterStatusProps) {
  return (
    <p
      role="status"
      aria-live="polite"
      className="flex items-center gap-2 text-xs leading-relaxed text-slate-600"
    >
      <span
        className={cx(
          "h-1.5 w-1.5 shrink-0 rounded-full",
          statusDotClasses[state],
        )}
        aria-hidden="true"
      />
      {children}
    </p>
  );
}

interface PartialDataNoticeProps {
  children: ReactNode;
}

export function PartialDataNotice({ children }: PartialDataNoticeProps) {
  return (
    <div
      role="status"
      className="flex items-start gap-3 border-b border-amber-200/80 bg-gradient-to-r from-amber-50 via-amber-50/70 to-white px-5 py-3"
    >
      <span
        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700 ring-1 ring-amber-200"
        aria-hidden="true"
      >
        <AlertCircleIcon className="h-3.5 w-3.5" />
      </span>
      <p className="text-sm leading-relaxed text-amber-900">
        <span className="font-semibold">Partial data. </span>
        {children}
      </p>
    </div>
  );
}

interface RegisterFootnoteProps {
  children: ReactNode;
}

export function RegisterFootnote({ children }: RegisterFootnoteProps) {
  return (
    <aside className="mt-6 flex max-w-4xl items-start gap-2.5 rounded-xl border border-slate-200/70 bg-white/70 px-4 py-3 shadow-sm backdrop-blur">
      <SparkIcon
        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-500"
        aria-hidden="true"
      />
      <p className="text-xs leading-relaxed text-slate-500">{children}</p>
    </aside>
  );
}
