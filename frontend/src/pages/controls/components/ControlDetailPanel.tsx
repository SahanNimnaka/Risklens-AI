import { Link } from "react-router-dom";

import type { ControlListItem } from "../../../api/types";
import { Badge } from "../../../components/ui/Badge";
import { buttonClasses } from "../../../components/ui/Button";
import {
  DetailMetadata,
  DetailSection,
} from "../../../components/ui/DetailSection";
import { StatTile } from "../../../components/ui/StatTile";
import { formatCount, formatDate, formatNumber } from "../../../lib/format";
import {
  controlCategoryLabels,
  controlEffectivenessLabels,
  controlFrequencyLabels,
  controlStatusLabels,
  departmentLabels,
} from "../../../lib/labels";
import { withAsOf } from "../../../lib/links";
import { controlEffectivenessTones } from "../../../lib/statusTones";

interface ControlDetailPanelProps {
  control: ControlListItem;
  asOf: string;
  isDefault: boolean;
}

export function ControlDetailPanel({
  control,
  asOf,
  isDefault,
}: ControlDetailPanelProps) {
  const metadata = [
    ["Control reference", control.control_ref],
    ["Owner", control.owner],
    ["Category", controlCategoryLabels[control.category]],
    ["Frequency", controlFrequencyLabels[control.frequency]],
    ["Lifecycle status", controlStatusLabels[control.status]],
    [
      "Last tested",
      control.days_since_tested === null
        ? "No test recorded by this date"
        : `${formatDate(control.last_tested_date)} (${formatCount(control.days_since_tested, "day")} ago)`,
    ],
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={controlEffectivenessTones[control.effectiveness]} dot>
          {controlEffectivenessLabels[control.effectiveness]}
        </Badge>
        <Badge>{departmentLabels[control.department]}</Badge>
      </div>

      {control.description && (
        <p className="text-sm leading-relaxed text-slate-600">
          {control.description}
        </p>
      )}

      <DetailSection id="control-metadata-heading" title="Control details">
        <DetailMetadata>
          {metadata.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-slate-500">{label}</dt>
              <dd className="mt-1 text-sm text-slate-900">{value}</dd>
            </div>
          ))}
        </DetailMetadata>
      </DetailSection>

      <DetailSection id="control-risk-heading" title="Risk context">
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <StatTile
            label="Weak-control points"
            value={formatNumber(control.rule_points)}
            detail={
              control.is_weak
                ? "Added to the department score by rule R6"
                : "Rule R6 does not apply to this control"
            }
            tone={control.is_weak ? "critical" : "default"}
          />
          <StatTile
            label="Linked findings"
            value={formatNumber(control.finding_count)}
            detail={`${formatNumber(control.open_finding_count)} unresolved · ${formatNumber(control.high_critical_finding_count)} high or critical`}
            tone={control.open_finding_count > 0 ? "warning" : "default"}
          />
        </dl>
      </DetailSection>

      {control.finding_count > 0 && (
        <Link
          to={withAsOf("/findings", asOf, isDefault, {
            control_ref: control.control_ref,
          })}
          className={buttonClasses("primary", "sm")}
        >
          View {formatCount(control.finding_count, "linked finding")}
        </Link>
      )}
    </div>
  );
}
