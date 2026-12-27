import type { ApiError } from "../../../api/client";
import type {
  PortfolioSummary,
  RiskBand,
  RuleBreakdown,
} from "../../../api/types";
import { Badge } from "../../../components/ui/Badge";
import {
  DataTable,
  type DataTableColumn,
} from "../../../components/ui/DataTable";
import { formatCount, formatNumber } from "../../../lib/format";
import { findingSeverityLabels } from "../../../lib/labels";
import { riskBandChartColors } from "../../../lib/chartColors";
import { alertSeverityTones, riskBandTones } from "../../../lib/severity";
import { cx } from "../../../lib/cx";
import { DashboardSection } from "./DashboardSection";

interface PortfolioRiskPanelProps {
  data: PortfolioSummary | null;
  loading: boolean;
  error: ApiError | null;
  onRetry: () => void;
  className?: string;
}

const BAND_ORDER: RiskBand[] = ["low", "medium", "high", "critical"];

function RiskBandMeter({ band }: { band: RiskBand }) {
  const activeIndex = BAND_ORDER.indexOf(band);

  return (
    <div className="mt-4">
      <div className="flex items-end gap-1.5">
        {BAND_ORDER.map((item, index) => {
          const active = item === band;
          const passed = index <= activeIndex;

          return (
            <div key={item} className="flex-1">
              <div
                className={cx(
                  "h-2 rounded-full transition-all duration-500",
                  !passed && "bg-slate-100",
                  active && "shadow-sm",
                )}
                style={
                  active
                    ? {
                        background: `linear-gradient(90deg, ${riskBandChartColors[item]}, ${riskBandChartColors[item]}bb)`,
                        boxShadow: `0 4px 14px -4px ${riskBandChartColors[item]}99`,
                      }
                    : passed
                      ? { backgroundColor: `${riskBandChartColors[item]}55` }
                      : undefined
                }
              />
            </div>
          );
        })}
      </div>
      <div className="mt-1.5 flex gap-1.5">
        {BAND_ORDER.map((item) => (
          <p
            key={item}
            className={cx(
              "flex-1 text-[10px] font-semibold uppercase tracking-[0.12em]",
              item === band ? "text-slate-900" : "text-slate-500",
            )}
          >
            {findingSeverityLabels[item]}
          </p>
        ))}
      </div>
    </div>
  );
}

export function PortfolioRiskPanel({
  data,
  loading,
  error,
  onRetry,
  className,
}: PortfolioRiskPanelProps) {
  const maxPoints = data
    ? Math.max(...data.breakdown.map((rule) => rule.points), 1)
    : 1;

  const columns: DataTableColumn<RuleBreakdown>[] = [
    {
      key: "rule",
      header: "Rule",
      render: (rule) => (
        <div>
          <p className="font-medium text-slate-900">{rule.rule_name}</p>
          <p className="mt-0.5 font-mono text-[10px] text-slate-500">
            {rule.rule_id}
          </p>
        </div>
      ),
    },
    {
      key: "severity",
      header: "Alert severity",
      render: (rule) => (
        <Badge tone={alertSeverityTones[rule.severity]}>
          {findingSeverityLabels[rule.severity]}
        </Badge>
      ),
    },
    {
      key: "hits",
      header: "Hits",
      align: "right",
      render: (rule) => (
        <span className="tabular-nums">{formatNumber(rule.hits)}</span>
      ),
    },
    {
      key: "points",
      header: "Points",
      align: "right",
      render: (rule) => (
        <div className="flex items-center justify-end gap-2">
          <span className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-slate-100 sm:block">
            <span
              className="block h-full rounded-full bg-gradient-to-r from-accent-400 to-indigo-500"
              style={{ width: `${(rule.points / maxPoints) * 100}%` }}
            />
          </span>
          <span className="font-semibold tabular-nums text-slate-900">
            {formatNumber(rule.points)}
          </span>
        </div>
      ),
    },
  ];

  return (
    <DashboardSection
      title="Portfolio risk"
      description="Deterministic score and rule contribution at this date."
      className={className}
      loading={loading}
      error={error}
      onRetry={onRetry}
      isEmpty={!data || data.breakdown.length === 0}
      emptyTitle="No rule hits at this date"
      emptyDescription="The portfolio score has no contributing rule hits for the selected evaluation date."
      skeletonRows={5}
    >
      {data && (
        <>
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                Composite risk score
              </p>
              <div className="mt-1.5 flex flex-wrap items-baseline gap-2.5">
                <p className="text-4xl font-semibold leading-none tracking-tight tabular-nums text-slate-950">
                  {formatNumber(data.score)}
                </p>
                <Badge tone={riskBandTones[data.band]} dot>
                  {findingSeverityLabels[data.band]} band
                </Badge>
              </div>
              <p className="mt-2 text-xs text-slate-500">
                {formatCount(data.total_hits, "rule hit")} across{" "}
                {formatCount(data.departments.length, "department")}
              </p>
              <RiskBandMeter band={data.band} />
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 text-left sm:text-right">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                Unresolved findings
              </p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">
                {formatNumber(data.open_findings.total)}
              </p>
              <p className="text-[11px] text-slate-500">context only, no points</p>
            </div>
          </div>

          <div className="mt-5 overflow-hidden rounded-xl border border-slate-200/80">
            <DataTable
              columns={columns}
              rows={data.breakdown}
              rowKey={(rule) => rule.rule_id}
              caption="Rule contribution to the portfolio risk score"
            />
          </div>

          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            Alert severity describes the rule that fired; it is not the
            severity of an individual finding.
          </p>
        </>
      )}
    </DashboardSection>
  );
}
