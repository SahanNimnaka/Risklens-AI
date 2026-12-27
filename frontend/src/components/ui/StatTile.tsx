import type { ReactNode } from "react";

import { cx } from "../../lib/cx";

export type StatTone = "default" | "teal" | "warning" | "critical";

interface StatTileProps {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  tone?: StatTone;
  icon?: ReactNode;
  className?: string;
}

const toneClasses: Record<
  StatTone,
  { container: string; bar: string; label: string; value: string; detail: string }
> = {
  default: {
    container: "border-slate-200/80 bg-white",
    bar: "from-accent-400 to-indigo-500",
    label: "text-slate-500",
    value: "text-slate-950",
    detail: "text-slate-500",
  },
  teal: {
    container:
      "border-accent-200/70 bg-gradient-to-br from-accent-50/70 via-white to-white",
    bar: "from-accent-300 to-teal-500",
    label: "text-accent-800",
    value: "text-slate-950",
    detail: "text-slate-500",
  },
  warning: {
    container:
      "border-amber-200/80 bg-gradient-to-br from-amber-50/80 via-white to-white",
    bar: "from-amber-400 to-orange-500",
    label: "text-amber-800",
    value: "text-amber-950",
    detail: "text-amber-800",
  },
  critical: {
    container:
      "border-red-200/80 bg-gradient-to-br from-red-50/80 via-white to-white",
    bar: "from-red-400 to-rose-500",
    label: "text-red-800",
    value: "text-red-950",
    detail: "text-red-800",
  },
};

/**
 * Shared metric tile for register summary strips and detail drawers. It keeps
 * the label/value/detail hierarchy and the coloured accent consistent.
 */
export function StatTile({
  label,
  value,
  detail,
  tone = "default",
  icon,
  className,
}: StatTileProps) {
  const styles = toneClasses[tone];

  return (
    <div
      className={cx(
        "relative overflow-hidden rounded-2xl border p-4 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card-hover",
        styles.container,
        className,
      )}
    >
      <span
        className={cx(
          "absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r",
          styles.bar,
        )}
        aria-hidden="true"
      />
      {icon && (
        <div
          className="absolute right-3 top-3 text-slate-300"
          aria-hidden="true"
        >
          {icon}
        </div>
      )}
      <dt
        className={cx(
          "pr-7 text-[10px] font-semibold uppercase tracking-[0.14em]",
          styles.label,
        )}
      >
        {label}
      </dt>
      <dd
        className={cx(
          "mt-2 text-2xl font-semibold tracking-tight tabular-nums",
          styles.value,
        )}
      >
        {value}
        {detail && (
          <span
            className={cx(
              "mt-1 block text-xs font-normal leading-relaxed",
              styles.detail,
            )}
          >
            {detail}
          </span>
        )}
      </dd>
    </div>
  );
}
