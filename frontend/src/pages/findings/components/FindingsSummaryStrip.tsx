import { StatTile } from "../../../components/ui/StatTile";
import { formatNumber, formatPoints } from "../../../lib/format";
import type { FindingRegisterSummary } from "../findingRegister";

interface FindingsSummaryStripProps {
  total: number | null;
  summary: FindingRegisterSummary | null;
  loading: boolean;
}

/**
 * Totals across the rows returned for the current filters. The register has no
 * pagination, so these totals describe every matching finding.
 */
export function FindingsSummaryStrip({
  total,
  summary,
  loading,
}: FindingsSummaryStripProps) {
  return (
    <dl
      aria-busy={loading}
      className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
    >
      <StatTile
        label="Matching findings"
        value={total === null ? "—" : formatNumber(total)}
        detail="Identified on or before the evaluation date"
      />
      <StatTile
        label="High or critical"
        value={summary === null ? "—" : formatNumber(summary.highCritical)}
        detail="Finding severity, across returned rows"
        tone={summary && summary.highCritical > 0 ? "critical" : "default"}
      />
      <StatTile
        label="Unresolved"
        value={summary === null ? "—" : formatNumber(summary.unresolved)}
        detail="Open or in progress"
        tone={summary && summary.unresolved > 0 ? "warning" : "default"}
      />
      <StatTile
        label="Direct rule points"
        value={summary === null ? "—" : formatPoints(summary.directPoints)}
        detail={
          summary === null
            ? "Sum of direct finding scores"
            : `${formatNumber(
                summary.withRuleHits,
              )} findings with direct hits`
        }
      />
    </dl>
  );
}
