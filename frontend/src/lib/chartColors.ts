import type { FindingSeverity, RiskBand } from "../api/types";

/**
 * Chart colours mirror the badge tones so the same severity or band never
 * changes meaning between a chart and a label. SVG cannot use Tailwind class
 * names directly, so the hex values are kept in one place.
 */
export const severityChartColors: Record<FindingSeverity, string> = {
  low: "#94a3b8",
  medium: "#f59e0b",
  high: "#f97316",
  critical: "#ef4444",
};

export const riskBandChartColors: Record<RiskBand, string> = {
  low: "#10b981",
  medium: "#f59e0b",
  high: "#f97316",
  critical: "#ef4444",
};

export const chartAxisColor = "#64748b";
export const chartGridColor = "#e2e8f0";

/** Shared Recharts tooltip chrome so every chart looks like one system. */
export const chartTooltipStyle = {
  borderRadius: "0.75rem",
  border: "1px solid #e2e8f0",
  boxShadow: "0 18px 40px -22px rgba(15, 23, 42, 0.35)",
  fontSize: "12px",
  padding: "0.55rem 0.7rem",
} as const;

export const chartTooltipLabelStyle = {
  color: "#0f172a",
  fontWeight: 600,
  marginBottom: "0.15rem",
} as const;
