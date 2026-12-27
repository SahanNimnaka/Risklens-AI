import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import {
  API_HEALTH_REFRESH_EVENT,
  fetchHealth,
} from "../../api/health";
import { useApiQuery } from "../../hooks/useApiQuery";
import { cx } from "../../lib/cx";
import { MenuIcon } from "../ui/icons";
import { AsOfControl } from "./AsOfControl";

const PAGE_TITLES: Record<string, string> = {
  "/": "Dashboard",
  "/audits": "Audits",
  "/findings": "Risk findings",
  "/controls": "Controls",
  "/recurring": "Recurring findings",
  "/anomalies": "Anomalies",
  "/actions": "Action plans",
};

interface TopbarProps {
  navigationOpen: boolean;
  onOpenNavigation: () => void;
}

export function Topbar({ navigationOpen, onOpenNavigation }: TopbarProps) {
  const location = useLocation();
  const pageTitle = PAGE_TITLES[location.pathname] ?? "Page not found";
  const { error, loading, refetch } = useApiQuery(
    (signal) => fetchHealth(signal),
    [],
  );

  useEffect(() => {
    window.addEventListener(API_HEALTH_REFRESH_EVENT, refetch);
    return () => window.removeEventListener(API_HEALTH_REFRESH_EVENT, refetch);
  }, [refetch]);

  const statusLabel = loading
    ? "Checking API"
    : error
      ? "API unavailable"
      : "API connected";
  const statusTone = loading
    ? "border-amber-200 bg-amber-50 text-amber-800"
    : error
      ? "border-red-200 bg-red-50 text-red-700"
      : "border-emerald-200 bg-emerald-50 text-emerald-700";
  const dotTone = loading
    ? "bg-amber-400"
    : error
      ? "bg-red-500"
      : "bg-emerald-500";

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/75 backdrop-blur-xl supports-[backdrop-filter]:bg-white/65">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onOpenNavigation}
          aria-label="Open navigation"
          aria-expanded={navigationOpen}
          aria-controls="mobile-navigation"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition-colors hover:border-accent-300 hover:text-accent-700 lg:hidden"
        >
          <MenuIcon className="h-5 w-5" />
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span
            className="hidden h-8 w-1 shrink-0 rounded-full bg-gradient-to-b from-accent-400 via-accent-500 to-indigo-500 sm:block"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent-700">
              RiskLens AI
            </p>
            <p className="truncate text-sm font-semibold text-slate-900">
              {pageTitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <AsOfControl />
          <div
            className="hidden h-8 w-px bg-slate-200 sm:block"
            aria-hidden="true"
          />
          <div
            role="status"
            aria-live="polite"
            title={error?.message}
            className={cx(
              "flex items-center gap-2 rounded-full border px-2.5 py-1 text-[11px] font-medium shadow-sm",
              statusTone,
            )}
          >
            <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
              {loading && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400/70" />
              )}
              <span
                className={cx("relative inline-flex h-1.5 w-1.5 rounded-full", dotTone)}
              />
            </span>
            <span className="hidden md:inline">{statusLabel}</span>
            <span className="sr-only md:hidden">{statusLabel}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
