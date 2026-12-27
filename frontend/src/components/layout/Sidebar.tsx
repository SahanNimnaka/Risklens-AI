import type { ComponentType, SVGProps } from "react";
import { NavLink } from "react-router-dom";

import { useAsOf } from "../../hooks/useAsOf";
import { cx } from "../../lib/cx";
import { withAsOf } from "../../lib/links";
import {
  ActionsIcon,
  AnomaliesIcon,
  AuditsIcon,
  BrandMark,
  CloseIcon,
  ControlsIcon,
  DashboardIcon,
  FindingsIcon,
  RecurringIcon,
} from "../ui/icons";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

interface NavItem {
  to: string;
  label: string;
  icon: IconComponent;
  end?: boolean;
}

interface NavSection {
  label: string;
  items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    label: "Overview",
    items: [{ to: "/", label: "Dashboard", icon: DashboardIcon, end: true }],
  },
  {
    label: "Registers",
    items: [
      { to: "/audits", label: "Audits", icon: AuditsIcon },
      { to: "/findings", label: "Risk findings", icon: FindingsIcon },
      { to: "/actions", label: "Action plans", icon: ActionsIcon },
      { to: "/controls", label: "Controls", icon: ControlsIcon },
    ],
  },
  {
    label: "Analytics",
    items: [
      { to: "/recurring", label: "Recurring findings", icon: RecurringIcon },
      { to: "/anomalies", label: "Anomalies", icon: AnomaliesIcon },
    ],
  },
];

interface SidebarProps {
  onNavigate?: () => void;
  onClose?: () => void;
}

export function Sidebar({ onNavigate, onClose }: SidebarProps) {
  const { asOf, isDefault } = useAsOf();

  return (
    <aside className="relative flex h-full w-full flex-col overflow-hidden bg-navy-950 text-slate-300">
      {/* Layered light and grid give the dark rail depth without images. */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-16 -top-20 h-64 w-64 rounded-full bg-accent-500/20 blur-3xl" />
        <div className="absolute -right-24 top-1/3 h-72 w-72 rounded-full bg-indigo-500/15 blur-3xl" />
        <div className="absolute inset-0 surface-grid opacity-[0.18]" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent-300/70 to-transparent" />
        <div className="absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-white/10 to-transparent" />
      </div>

      <div className="relative flex h-20 items-center gap-3 px-5">
        <BrandMark className="h-10 w-10 shrink-0 drop-shadow-[0_10px_22px_rgba(6,182,212,0.4)]" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold tracking-tight text-white">
            RiskLens <span className="text-accent-300">AI</span>
          </p>
          <p className="truncate text-[10px] uppercase tracking-[0.2em] text-slate-500">
            Audit intelligence
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label="Close navigation"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        )}
      </div>

      <div
        className="relative mx-5 h-px bg-gradient-to-r from-white/20 via-white/5 to-transparent"
        aria-hidden="true"
      />

      <nav
        aria-label="Primary"
        className="sidebar-scroll relative flex-1 overflow-y-auto px-3 py-5"
      >
        {NAV_SECTIONS.map((section) => (
          <div key={section.label} className="mb-7 last:mb-0">
            <p className="flex items-center gap-2 px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              <span
                className="h-px w-3 bg-gradient-to-r from-accent-400/80 to-transparent"
                aria-hidden="true"
              />
              {section.label}
            </p>
            <ul className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const target = withAsOf(item.to, asOf, isDefault);

                return (
                  <li key={item.to}>
                    <NavLink
                      to={target}
                      end={item.end}
                      onClick={onNavigate}
                      className={({ isActive }) =>
                        cx(
                          "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                          isActive
                            ? "bg-white/[0.09] text-white shadow-inset-line ring-1 ring-inset ring-white/10"
                            : "text-slate-400 hover:bg-white/[0.05] hover:text-white",
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span
                            aria-hidden="true"
                            className={cx(
                              "absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-gradient-to-b from-accent-300 to-accent-500 transition-opacity",
                              isActive
                                ? "opacity-100"
                                : "opacity-0 group-hover:opacity-50",
                            )}
                          />
                          <span
                            aria-hidden="true"
                            className={cx(
                              "grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-colors",
                              isActive
                                ? "bg-accent-400/15 text-accent-200 ring-1 ring-inset ring-accent-300/25"
                                : "bg-white/[0.03] text-slate-400 group-hover:bg-white/10 group-hover:text-accent-200",
                            )}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="flex-1">{item.label}</span>
                          <span
                            aria-hidden="true"
                            className={cx(
                              "h-1.5 w-1.5 rounded-full bg-accent-300 shadow-[0_0_10px_2px_rgba(34,211,238,0.55)] transition-opacity",
                              isActive
                                ? "opacity-100"
                                : "opacity-0 group-hover:opacity-40",
                            )}
                          />
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="relative p-3">
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur">
          <div
            className="absolute -right-8 -top-8 h-20 w-20 rounded-full bg-accent-400/20 blur-2xl"
            aria-hidden="true"
          />
          <div className="relative flex items-center gap-2">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-300">
              Synthetic dataset
            </p>
          </div>
          <p className="relative mt-2 text-xs leading-relaxed text-slate-400">
            Read-only generated audit records. Unusual patterns are advisory, not
            findings of fraud.
          </p>
          <div className="relative mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-[10px] text-slate-500">
            <span>RiskLens v0.1</span>
            <span className="rounded-md bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
              R1–R6
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
