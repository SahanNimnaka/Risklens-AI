import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { ApiError } from "../../../api/client";
import type { FindingSeverity, OpenFindingCounts } from "../../../api/types";
import { Badge } from "../../../components/ui/Badge";
import {
  chartAxisColor,
  chartGridColor,
  chartTooltipLabelStyle,
  chartTooltipStyle,
  severityChartColors,
} from "../../../lib/chartColors";
import { formatNumber } from "../../../lib/format";
import { findingSeverityLabels } from "../../../lib/labels";
import { DashboardSection } from "./DashboardSection";

interface OpenFindingsPanelProps {
  data: OpenFindingCounts | null;
  loading: boolean;
  error: ApiError | null;
  onRetry: () => void;
  className?: string;
}

const SEVERITIES: FindingSeverity[] = ["low", "medium", "high", "critical"];

export function OpenFindingsPanel({
  data,
  loading,
  error,
  onRetry,
  className,
}: OpenFindingsPanelProps) {
  const chartData = SEVERITIES.map((severity) => ({
    severity,
    label: findingSeverityLabels[severity],
    value: data?.[severity] ?? 0,
  }));
  const summary = chartData
    .map((row) => `${row.label} ${formatNumber(row.value)}`)
    .join(", ");

  return (
    <DashboardSection
      title="Unresolved findings"
      description="Open or in progress, by finding severity."
      className={className}
      loading={loading}
      error={error}
      onRetry={onRetry}
      isEmpty={!data || data.total === 0}
      emptyTitle="No unresolved findings at this date"
      emptyDescription="Findings that are still open or in progress will appear here."
      skeletonRows={4}
    >
      {data && (
        <>
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <p className="text-4xl font-semibold leading-none tracking-tight tabular-nums text-slate-950">
              {formatNumber(data.total)}
            </p>
            <Badge tone="critical" dot>
              {formatNumber(data.critical)} critical
            </Badge>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Resolved and accepted findings are excluded.
          </p>

          <div
            role="img"
            aria-label={`Unresolved findings by severity: ${summary}.`}
            className="mt-3 h-56 w-full"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 22, right: 8, bottom: 4, left: 0 }}
              >
                <defs>
                  {SEVERITIES.map((severity) => (
                    <linearGradient
                      key={severity}
                      id={`severity-fill-${severity}`}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor={severityChartColors[severity]}
                        stopOpacity={0.95}
                      />
                      <stop
                        offset="100%"
                        stopColor={severityChartColors[severity]}
                        stopOpacity={0.55}
                      />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid vertical={false} stroke={chartGridColor} />
                <XAxis
                  dataKey="label"
                  stroke={chartAxisColor}
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  interval={0}
                />
                <YAxis
                  allowDecimals={false}
                  stroke={chartAxisColor}
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  width={32}
                />
                <Tooltip
                  cursor={{ fill: "rgba(6, 182, 212, 0.06)" }}
                  contentStyle={chartTooltipStyle}
                  labelStyle={chartTooltipLabelStyle}
                />
                <Bar
                  dataKey="value"
                  name="Findings"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={58}
                >
                  {chartData.map((row) => (
                    <Cell
                      key={row.severity}
                      fill={`url(#severity-fill-${row.severity})`}
                    />
                  ))}
                  <LabelList
                    dataKey="value"
                    position="top"
                    fontSize={11}
                    fontWeight={600}
                    fill="#334155"
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            These counts are context and do not add risk points.
          </p>
        </>
      )}
    </DashboardSection>
  );
}
