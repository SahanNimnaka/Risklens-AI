import type {
  ActionPlanListItem,
  AuditAnomaly,
  AuditListItem,
  ControlListItem,
  FindingListItem,
} from "../api/types";
import type { CsvColumn } from "./csv";
import {
  actionStatusLabels,
  auditStatusLabels,
  auditTypeLabels,
  controlCategoryLabels,
  controlEffectivenessLabels,
  controlStatusLabels,
  departmentLabels,
  findingSeverityLabels,
  findingStatusLabels,
  rootCauseLabels,
} from "./labels";

/** CSV columns per register. Dates stay in ISO format so they sort correctly. */

export const auditExportColumns: CsvColumn<AuditListItem>[] = [
  { header: "Audit", value: (row) => row.audit_ref },
  { header: "Title", value: (row) => row.title },
  { header: "Department", value: (row) => departmentLabels[row.department] },
  { header: "Type", value: (row) => auditTypeLabels[row.audit_type] },
  { header: "Lead auditor", value: (row) => row.lead_auditor },
  { header: "Start date", value: (row) => row.start_date },
  { header: "End date", value: (row) => row.end_date },
  { header: "Status", value: (row) => auditStatusLabels[row.status] },
  { header: "Findings", value: (row) => row.finding_count },
  { header: "Open findings", value: (row) => row.open_finding_count },
  { header: "Actions", value: (row) => row.action_count },
  { header: "Overdue actions", value: (row) => row.overdue_action_count },
];

export const findingExportColumns: CsvColumn<FindingListItem>[] = [
  { header: "Finding", value: (row) => row.finding_ref },
  { header: "Title", value: (row) => row.title },
  { header: "Severity", value: (row) => findingSeverityLabels[row.severity] },
  { header: "Status", value: (row) => findingStatusLabels[row.status] },
  { header: "Department", value: (row) => departmentLabels[row.department] },
  {
    header: "Root cause",
    value: (row) => rootCauseLabels[row.root_cause_category],
  },
  { header: "Identified date", value: (row) => row.identified_date },
  { header: "Audit", value: (row) => row.audit_ref },
  { header: "Control", value: (row) => row.control_ref },
  { header: "Actions", value: (row) => row.action_count },
  { header: "Direct risk score", value: (row) => row.risk_score },
  { header: "Rules", value: (row) => row.rule_ids.join("; ") },
];

export const actionExportColumns: CsvColumn<ActionPlanListItem>[] = [
  { header: "Action", value: (row) => row.action_id },
  { header: "Description", value: (row) => row.action_description },
  { header: "Owner", value: (row) => row.assigned_owner },
  { header: "Status", value: (row) => actionStatusLabels[row.status] },
  { header: "Due date", value: (row) => row.due_date },
  { header: "Completion date", value: (row) => row.completion_date },
  { header: "Overdue", value: (row) => (row.is_overdue ? "Yes" : "No") },
  { header: "Days overdue", value: (row) => row.days_overdue },
  { header: "Finding", value: (row) => row.finding_ref },
  {
    header: "Finding severity",
    value: (row) => findingSeverityLabels[row.finding_severity],
  },
  { header: "Audit", value: (row) => row.audit_ref },
  { header: "Department", value: (row) => departmentLabels[row.department] },
  { header: "Rule points", value: (row) => row.rule_points },
];

export const controlExportColumns: CsvColumn<ControlListItem>[] = [
  { header: "Control", value: (row) => row.control_ref },
  { header: "Name", value: (row) => row.name },
  { header: "Department", value: (row) => departmentLabels[row.department] },
  { header: "Category", value: (row) => controlCategoryLabels[row.category] },
  { header: "Owner", value: (row) => row.owner },
  { header: "Status", value: (row) => controlStatusLabels[row.status] },
  {
    header: "Effectiveness",
    value: (row) => controlEffectivenessLabels[row.effectiveness],
  },
  { header: "Last tested", value: (row) => row.last_tested_date },
  { header: "Linked findings", value: (row) => row.finding_count },
  { header: "Open findings", value: (row) => row.open_finding_count },
  { header: "R6 points", value: (row) => row.rule_points },
];

export const anomalyExportColumns: CsvColumn<AuditAnomaly>[] = [
  { header: "Audit", value: (row) => row.audit_ref },
  { header: "Title", value: (row) => row.audit_title },
  { header: "Department", value: (row) => departmentLabels[row.department] },
  { header: "Anomaly score", value: (row) => row.anomaly_score.toFixed(4) },
  { header: "Percentile", value: (row) => row.score_percentile.toFixed(1) },
  {
    header: "Advisory flag",
    value: (row) => (row.is_anomaly ? "Flagged" : "Not flagged"),
  },
  { header: "Rule points", value: (row) => row.rule_points },
];
