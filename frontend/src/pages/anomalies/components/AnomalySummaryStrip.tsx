import { StatTile } from "../../../components/ui/StatTile";
import { formatDecimal, formatNumber, formatPercent } from "../../../lib/format";
import type { AnomalyRegisterSummary } from "../anomalyRegister";

interface AnomalySummaryStripProps {
  summary: AnomalyRegisterSummary | null;
  contamination: number | null;
  loading: boolean;
}

/**
 * Totals across the rows visible after the department and flag filters. The
 * anomaly API has no pagination, so these totals describe every matching audit.
 */
export function AnomalySummaryStrip({
  summary,
  contamination,
  loading,
}: AnomalySummaryStripProps) {
  return (
    <dl
      aria-busy={loading}
      className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
    >
      <StatTile
        label="Matching audits"
        value={summary === null ? "—" : formatNumber(summary.matching)}
        detail="Eligible audits after the selected filters"
      />
      <StatTile
        label="Advisory flags"
        value={summary === null ? "—" : formatNumber(summary.flagged)}
        detail={
          contamination === null
            ? "Advisory cut at the detector contamination"
            : `Advisory cut at ${formatPercent(contamination * 100, 0)} contamination`
        }
        tone={summary && summary.flagged > 0 ? "warning" : "default"}
      />
      <StatTile
        label="Highest score"
        value={
          summary === null
            ? "—"
            : summary.highestScore === null
              ? "—"
              : formatDecimal(summary.highestScore, 3)
        }
        detail="Continuous score; higher means more unusual"
      />
      <StatTile
        label="Rule points (context)"
        value={summary === null ? "—" : formatNumber(summary.rulePoints)}
        detail="Joined after scoring; never a model input"
      />
    </dl>
  );
}
