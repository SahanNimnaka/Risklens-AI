import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { cx } from "../../../lib/cx";

export interface KpiItem {
  key: string;
  label: string;
  value: ReactNode;
  detail: ReactNode;
  icon: ReactNode;
  /** Register behind the metric. The whole tile becomes a link. */
  href?: string;
  badge?: ReactNode;
  loading: boolean;
  failed: boolean;
}

const iconTones = [
  "bg-accent-400/15 text-accent-200 ring-accent-300/20",
  "bg-sky-50 text-sky-600 ring-sky-100",
  "bg-violet-50 text-violet-600 ring-violet-100",
  "bg-amber-50 text-amber-600 ring-amber-100",
  "bg-rose-50 text-rose-600 ring-rose-100",
];

const barTones = [
  "from-accent-300 to-indigo-500",
  "from-sky-400 to-cyan-500",
  "from-violet-400 to-indigo-500",
  "from-amber-400 to-orange-500",
  "from-rose-400 to-red-500",
];

/**
 * The KPI row. The first tile is treated as the portfolio headline; the rest
 * stay light so the row has a clear focal point instead of five equal boxes.
 * Tiles are independent: one failed endpoint shows "Unavailable" in its tile
 * without hiding the other metrics.
 */
export function KpiStrip({ items }: { items: KpiItem[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
      {items.map((item, index) => {
        const hero = index === 0;
        const tone = index % iconTones.length;

        return (
          <div
            key={item.key}
            aria-busy={item.loading}
            className={cx(
              "group relative overflow-hidden rounded-2xl border p-4 transition-all duration-300 hover:-translate-y-0.5",
              hero
                ? "border-white/10 bg-navy-950 text-white shadow-[0_24px_50px_-26px_rgba(5,15,29,0.95)]"
                : "border-slate-200/80 bg-white shadow-card hover:shadow-card-hover",
              item.failed && "border-red-300/70",
            )}
          >
            <span
              className={cx(
                "absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r",
                barTones[tone],
              )}
              aria-hidden="true"
            />
            {hero && (
              <>
                <div
                  className="absolute inset-0 surface-grid opacity-[0.18]"
                  aria-hidden="true"
                />
                <div
                  className="absolute -right-10 -top-12 h-32 w-32 rounded-full bg-accent-400/25 blur-3xl"
                  aria-hidden="true"
                />
              </>
            )}

            <div className="relative flex items-start justify-between gap-3">
              <p
                className={cx(
                  "text-[10px] font-semibold uppercase leading-relaxed tracking-[0.14em]",
                  hero ? "text-slate-400" : "text-slate-500",
                )}
              >
                {item.href ? (
                  <Link
                    to={item.href}
                    className="rounded after:absolute after:-inset-4 hover:text-accent-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
                  >
                    {item.label}
                  </Link>
                ) : (
                  item.label
                )}
              </p>
              <span
                className={cx(
                  "grid h-9 w-9 shrink-0 place-items-center rounded-xl ring-1 ring-inset transition-transform duration-300 group-hover:scale-105",
                  iconTones[tone],
                )}
                aria-hidden="true"
              >
                {item.icon}
              </span>
            </div>

            {item.loading ? (
              <div className="relative mt-3 space-y-2" aria-hidden="true">
                <div
                  className={cx(
                    "h-7 w-20 rounded-lg",
                    hero ? "bg-white/10" : "skeleton-shimmer",
                  )}
                />
                <div
                  className={cx(
                    "h-3 w-28 rounded",
                    hero ? "bg-white/5" : "skeleton-shimmer",
                  )}
                />
              </div>
            ) : item.failed ? (
              <>
                <p
                  className={cx(
                    "relative mt-2 text-2xl font-semibold",
                    hero ? "text-white/50" : "text-slate-500",
                  )}
                >
                  —
                </p>
                <p
                  className={cx(
                    "relative mt-1 text-xs",
                    hero ? "text-red-200" : "text-red-700",
                  )}
                >
                  Data unavailable
                </p>
              </>
            ) : (
              <>
                <div className="relative mt-2 flex flex-wrap items-baseline gap-2">
                  <p
                    className={cx(
                      "text-[1.65rem] font-semibold leading-none tracking-tight tabular-nums sm:text-3xl",
                      hero ? "text-white" : "text-slate-950",
                    )}
                  >
                    {item.value}
                  </p>
                  {item.badge}
                </div>
                <p
                  className={cx(
                    "relative mt-2 text-xs leading-relaxed",
                    hero ? "text-slate-400" : "text-slate-500",
                  )}
                >
                  {item.detail}
                </p>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
