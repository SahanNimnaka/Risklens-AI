import type { ApiError } from "../../../api/client";
import type { AnomalyListResponse } from "../../../api/types";
import { Badge } from "../../../components/ui/Badge";
import {
  formatDecimal,
  formatNumber,
  formatPercent,
} from "../../../lib/format";
import {
  anomalyFeatureLabel,
  departmentLabels,
  deviationDirectionLabel,
} from "../../../lib/labels";
import { cx } from "../../../lib/cx";
import { selectTopAnomalies } from "../dashboardData";
import { DashboardSection } from "./DashboardSection";
import { PanelLink } from "./PanelLink";

interface AnomalyWatchPanelProps {
  data: AnomalyListResponse | null;
  loading: boolean;
  error: ApiError | null;
  onRetry: () => void;
  href: string;
  className?: string;
}

export function AnomalyWatchPanel({
  data,
  loading,
  error,
  onRetry,
  href,
  className,
}: AnomalyWatchPanelProps) {
  const topAudits = data ? selectTopAnomalies(data.audits, 3) : [];

  return (
    <DashboardSection
      title="Anomaly watch"
      description="Peer-relative signals; advisory only."
      actions={<PanelLink to={href}>View anomalies</PanelLink>}
      className={className}
      loading={loading}
      error={error}
      onRetry={onRetry}
      isEmpty={!data || data.total === 0}
      emptyTitle="No eligible audits at this date"
      emptyDescription="An audit becomes eligible for anomaly scoring after it starts and has at least one finding identified by the selected date."
      skeletonRows={4}
    >
      {data && (
        <>
          <div className="flex flex-wrap items-baseline gap-2">
            <p className="text-4xl font-semibold leading-none tracking-tight tabular-nums text-slate-950">
              {formatNumber(data.flagged)}
            </p>
            <p className="text-sm text-slate-500">
              of {formatNumber(data.total)} eligible audits flagged
            </p>
          </div>

          <p className="mt-3 rounded-xl border border-sky-200/80 bg-gradient-to-r from-sky-50 to-cyan-50/60 px-3 py-2 text-xs leading-relaxed text-sky-900">
            {data.disclaimer}
          </p>

          <ul className="mt-3 space-y-1.5">
            {topAudits.map((audit, index) => {
              const deviation = audit.deviations[0];

              return (
                <li
                  key={audit.audit_ref}
                  className="group flex items-start gap-3 rounded-xl border border-transparent px-2 py-2.5 transition-colors hover:border-slate-200/80 hover:bg-slate-50/70"
                >
                  <span
                    className={cx(
                      "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[11px] font-semibold ring-1 ring-inset",
                      index === 0
                        ? "bg-gradient-to-br from-amber-100 to-orange-100 text-amber-800 ring-amber-200"
                        : "bg-slate-50 text-slate-500 ring-slate-200",
                    )}
                    aria-hidden="true"
                  >
                    #{index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] text-slate-500">
                          {audit.audit_ref}
                        </p>
                        <p
                          className="truncate text-sm font-medium text-slate-900"
                          title={audit.audit_title}
                        >
                          {audit.audit_title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {departmentLabels[audit.department]}
                        </p>
                      </div>
                      <Badge tone={audit.is_anomaly ? "warning" : "neutral"} dot>
                        {audit.is_anomaly ? "Flagged" : "Ranked"}
                      </Badge>
                    </div>

                    <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-500">
                      <span>
                        Score{" "}
                        <span className="font-medium tabular-nums text-slate-700">
                          {formatDecimal(audit.anomaly_score, 3)}
                        </span>
                      </span>
                      <span>
                        Percentile{" "}
                        <span className="font-medium tabular-nums text-slate-700">
                          {formatPercent(audit.score_percentile)}
                        </span>
                      </span>
                      <span className="min-w-0 truncate">
                        {deviation
                          ? `${anomalyFeatureLabel(deviation.feature)} ${deviationDirectionLabel(deviation.direction)}`
                          : "No material peer deviation"}
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <p className="mt-3 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-500">
            Detector: {data.detector.method}, contamination{" "}
            {formatPercent(data.detector.contamination * 100, 0)}. An unusual
            audit is not necessarily a risky or fraudulent one.
          </p>
        </>
      )}
    </DashboardSection>
  );
}
