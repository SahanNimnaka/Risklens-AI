import { StatTile } from "../../../components/ui/StatTile";
import { formatNumber, formatPoints } from "../../../lib/format";
import type { ActionRegisterSummary } from "../actionRegister";

interface ActionsSummaryStripProps {
  total: number | null;
  summary: ActionRegisterSummary | null;
  loading: boolean;
}

/**
 * Totals across the rows returned for the current filters. The register has no
 * pagination, so these totals describe every matching action plan.
 */
export function ActionsSummaryStrip({
  total,
  summary,
  loading,
}: ActionsSummaryStripProps) {
  return (
    <dl
      aria-busy={loading}
      className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
    >
      <StatTile
        label="Matching actions"
        value={total === null ? "—" : formatNumber(total)}
        detail="Attached to findings visible at the evaluation date"
      />
      <StatTile
        label="Overdue"
        value={summary === null ? "—" : formatNumber(summary.overdue)}
        detail="API overdue state, same rule as R1"
        tone={summary && summary.overdue > 0 ? "critical" : "default"}
      />
      <StatTile
        label="Blocked"
        value={summary === null ? "—" : formatNumber(summary.blocked)}
        detail="Blocked, not completed actions"
        tone={summary && summary.blocked > 0 ? "warning" : "default"}
      />
      <StatTile
        label="Action rule points"
        value={summary === null ? "—" : formatPoints(summary.rulePoints)}
        detail="R1 and R5 points on returned actions"
      />
    </dl>
  );
}
