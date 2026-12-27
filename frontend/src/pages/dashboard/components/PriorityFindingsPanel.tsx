import { Link } from "react-router-dom";

import type { ApiError } from "../../../api/client";
import type { FindingListItem } from "../../../api/types";
import { Badge } from "../../../components/ui/Badge";
import { severityChartColors } from "../../../lib/chartColors";
import { formatDate, formatNumber } from "../../../lib/format";
import {
  departmentLabels,
  findingSeverityLabels,
  findingStatusLabels,
} from "../../../lib/labels";
import { findingSeverityTones } from "../../../lib/severity";
import { findingStatusTones } from "../../../lib/statusTones";
import { selectPriorityFindings } from "../dashboardData";
import { DashboardSection } from "./DashboardSection";
import { PanelLink } from "./PanelLink";

interface PriorityFindingsPanelProps {
  findings: FindingListItem[] | null;
  loading: boolean;
  error: ApiError | null;
  onRetry: () => void;
  href: string;
  findingHref: (findingRef: string) => string;
  className?: string;
}

export function PriorityFindingsPanel({
  findings,
  loading,
  error,
  onRetry,
  href,
  findingHref,
  className,
}: PriorityFindingsPanelProps) {
  const priorityFindings = findings ? selectPriorityFindings(findings, 5) : [];

  return (
    <DashboardSection
      title="Priority findings"
      description="Unresolved high and critical findings, highest direct rule score first."
      actions={<PanelLink to={href}>View findings</PanelLink>}
      className={className}
      loading={loading}
      error={error}
      onRetry={onRetry}
      isEmpty={priorityFindings.length === 0}
      emptyTitle="No unresolved high or critical findings"
      emptyDescription="Unresolved high and critical findings identified by the selected date will appear here."
      skeletonRows={5}
    >
      <ol className="space-y-2">
        {priorityFindings.map((finding) => (
          <li
            key={finding.finding_ref}
            className="rounded-xl border border-slate-200/70 border-l-4 bg-white p-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            style={{ borderLeftColor: severityChartColors[finding.severity] }}
          >
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={findingSeverityTones[finding.severity]} dot>
                {findingSeverityLabels[finding.severity]}
              </Badge>
              <span className="font-mono text-[10px] text-slate-500">
                {finding.finding_ref}
              </span>
              <Badge tone={findingStatusTones[finding.status]}>
                {findingStatusLabels[finding.status]}
              </Badge>
              <span className="ml-auto rounded-md bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-slate-600 ring-1 ring-inset ring-slate-200/70">
                {formatNumber(finding.risk_score)} pts
              </span>
            </div>

            <p className="mt-1.5 text-sm font-medium leading-snug text-slate-900">
              <Link
                to={findingHref(finding.finding_ref)}
                className="rounded hover:text-accent-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
              >
                {finding.title}
              </Link>
            </p>
            <p
              className="mt-0.5 truncate text-xs text-slate-500"
              title={finding.audit_title}
            >
              {finding.audit_ref} · {finding.audit_title}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              {departmentLabels[finding.department]} · identified{" "}
              {formatDate(finding.identified_date)}
            </p>
          </li>
        ))}
      </ol>

      <p className="mt-3 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-500">
        Direct scores come from rule hits attached to each finding. They are not
        portfolio-calibrated risk bands.
      </p>
    </DashboardSection>
  );
}
