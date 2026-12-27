import { Link } from "react-router-dom";

import type { AuditListItem } from "../../../api/types";
import { Badge } from "../../../components/ui/Badge";
import { buttonClasses } from "../../../components/ui/Button";
import {
  DetailMetadata,
  DetailSection,
} from "../../../components/ui/DetailSection";
import { StatTile } from "../../../components/ui/StatTile";
import { formatCount, formatDate, formatNumber } from "../../../lib/format";
import {
  auditStatusLabels,
  auditTypeLabels,
  departmentLabels,
} from "../../../lib/labels";
import { withAsOf } from "../../../lib/links";
import { auditStatusTones } from "../../../lib/statusTones";

interface AuditDetailPanelProps {
  audit: AuditListItem;
  asOf: string;
  isDefault: boolean;
}

export function AuditDetailPanel({
  audit,
  asOf,
  isDefault,
}: AuditDetailPanelProps) {
  const findingsHref = withAsOf(
    `/findings?audit_ref=${encodeURIComponent(audit.audit_ref)}`,
    asOf,
    isDefault,
  );
  const actionsHref = withAsOf(
    `/actions?audit_ref=${encodeURIComponent(audit.audit_ref)}`,
    asOf,
    isDefault,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={auditStatusTones[audit.status]} dot>
          {auditStatusLabels[audit.status]}
        </Badge>
        <Badge>{departmentLabels[audit.department]}</Badge>
        <Badge tone="info">{auditTypeLabels[audit.audit_type]}</Badge>
      </div>

      <p className="text-sm leading-relaxed text-slate-600">
        Audit engagement recorded as of {formatDate(asOf)}. All counts below are
        calculated by the API for this evaluation date.
      </p>

      <DetailSection
        id="audit-metadata-heading"
        title="Engagement details"
      >
        <DetailMetadata>
          <div>
            <dt className="text-xs text-slate-500">Audit reference</dt>
            <dd className="mt-1 font-mono text-sm text-slate-900">
              {audit.audit_ref}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Lead auditor</dt>
            <dd className="mt-1 text-sm text-slate-900">
              {audit.lead_auditor}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Start date</dt>
            <dd className="mt-1 text-sm text-slate-900">
              {formatDate(audit.start_date)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">End date</dt>
            <dd className="mt-1 text-sm text-slate-900">
              {formatDate(audit.end_date)}
            </dd>
          </div>
        </DetailMetadata>
      </DetailSection>

      <DetailSection
        id="audit-counts-heading"
        title="Findings and actions"
        description="Every count is owned by the API and reflects the selected evaluation date."
      >
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <StatTile
            label="Findings raised"
            value={formatNumber(audit.finding_count)}
            detail={`${formatCount(audit.open_finding_count, "finding")} still open or in progress`}
            tone="teal"
          />
          <StatTile
            label="Open findings"
            value={formatNumber(audit.open_finding_count)}
            detail="Open or in progress at this date"
            tone={audit.open_finding_count > 0 ? "warning" : "default"}
          />
          <StatTile
            label="Actions raised"
            value={formatNumber(audit.action_count)}
            detail="Action plans attached to this audit"
          />
          <StatTile
            label="Overdue actions"
            value={formatNumber(audit.overdue_action_count)}
            detail="Using the API overdue rule at the selected date"
            tone={audit.overdue_action_count > 0 ? "critical" : "default"}
          />
        </dl>
      </DetailSection>

      <DetailSection id="audit-links-heading" title="Related records">
        <div className="flex flex-wrap gap-2">
          <Link to={findingsHref} className={buttonClasses("secondary", "sm")}>
            View findings ({formatNumber(audit.finding_count)})
          </Link>
          <Link to={actionsHref} className={buttonClasses("secondary", "sm")}>
            View action plans ({formatNumber(audit.action_count)})
          </Link>
        </div>
        <p className="text-xs leading-relaxed text-slate-500">
          These links open the related register filtered to this audit and keep
          the current evaluation date.
        </p>
      </DetailSection>
    </div>
  );
}
