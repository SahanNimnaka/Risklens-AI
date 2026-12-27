import { StatTile } from "../../../components/ui/StatTile";
import { formatNumber } from "../../../lib/format";
import type { AuditRegisterSummary } from "../auditRegister";

interface RegisterSummaryProps {
  total: number | null;
  summary: AuditRegisterSummary | null;
  loading: boolean;
}

/**
 * Totals across the rows returned for the current filters. The register has no
 * pagination, so these totals describe every matching audit.
 */
export function AuditRegisterSummaryStrip({
  total,
  summary,
  loading,
}: RegisterSummaryProps) {
  return (
    <dl
      aria-busy={loading}
      className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
    >
      <StatTile
        label="Matching audits"
        value={total === null ? "—" : formatNumber(total)}
        detail="Started on or before the evaluation date"
      />
      <StatTile
        label="Findings raised"
        value={summary === null ? "—" : formatNumber(summary.findings)}
        detail="Across returned audits"
      />
      <StatTile
        label="Open findings"
        value={summary === null ? "—" : formatNumber(summary.openFindings)}
        detail="Open or in progress"
        tone={summary && summary.openFindings > 0 ? "warning" : "default"}
      />
      <StatTile
        label="Overdue actions"
        value={summary === null ? "—" : formatNumber(summary.overdueActions)}
        detail="In returned audits"
        tone={summary && summary.overdueActions > 0 ? "critical" : "default"}
      />
    </dl>
  );
}
