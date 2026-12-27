"""Pydantic response models for the read-only audit data API.

These models expose the operational records the frontend needs for the audit,
finding and action-plan pages. Risk values are computed by the existing engine
and included here for display; they are not recalculated by clients.
"""

from __future__ import annotations

from datetime import date

from pydantic import BaseModel

from app.models.enums import (
    ActionStatus,
    AuditStatus,
    AuditType,
    ControlCategory,
    ControlEffectiveness,
    ControlFrequency,
    ControlStatus,
    Department,
    FindingSeverity,
    FindingStatus,
    RootCauseCategory,
)
from app.schemas.risk import RuleHitResponse


class AuditListItem(BaseModel):
    """One audit engagement with counts at the requested as-of date."""

    audit_ref: str
    title: str
    department: Department
    audit_type: AuditType
    lead_auditor: str
    start_date: date
    end_date: date | None
    status: AuditStatus
    finding_count: int
    open_finding_count: int
    action_count: int
    overdue_action_count: int


class AuditListResponse(BaseModel):
    """Complete audit directory for one as-of date."""

    as_of: date
    total: int
    items: list[AuditListItem]


class FindingListItem(BaseModel):
    """One finding with its audit context and direct rule attribution."""

    finding_ref: str
    title: str
    severity: FindingSeverity
    status: FindingStatus
    root_cause_category: RootCauseCategory
    identified_date: date
    audit_ref: str
    audit_title: str
    department: Department
    control_ref: str | None
    action_count: int
    risk_score: int
    risk_band: str
    rule_ids: list[str]


class FindingListResponse(BaseModel):
    """Findings identified by the requested as-of date."""

    as_of: date
    total: int
    items: list[FindingListItem]


class ActionPlanListItem(BaseModel):
    """One action plan with its finding context and action-level rule hits."""

    action_id: int
    action_description: str
    assigned_owner: str
    due_date: date
    status: ActionStatus
    completion_date: date | None
    is_overdue: bool
    days_overdue: int
    finding_ref: str
    finding_title: str
    finding_severity: FindingSeverity
    finding_status: FindingStatus
    audit_ref: str
    audit_title: str
    department: Department
    rule_points: int
    rule_hits: list[RuleHitResponse]


class ActionPlanListResponse(BaseModel):
    """Action plans visible at the requested as-of date."""

    as_of: date
    total: int
    items: list[ActionPlanListItem]


class ControlListItem(BaseModel):
    """One control with the findings raised against it and its R6 result."""

    control_ref: str
    name: str
    description: str | None
    department: Department
    category: ControlCategory
    owner: str
    frequency: ControlFrequency
    status: ControlStatus
    effectiveness: ControlEffectiveness
    last_tested_date: date | None
    days_since_tested: int | None
    finding_count: int
    open_finding_count: int
    high_critical_finding_count: int
    is_weak: bool
    rule_points: int


class ControlListResponse(BaseModel):
    """Control library with finding counts at the requested as-of date."""

    as_of: date
    total: int
    items: list[ControlListItem]


class RecurringFindingCluster(BaseModel):
    """Findings in one department that share a root cause (Rule 4)."""

    department: Department
    root_cause_category: RootCauseCategory
    finding_count: int
    unresolved_count: int
    high_critical_count: int
    audit_count: int
    first_identified: date
    last_identified: date
    rule_points: int
    findings: list[FindingListItem]


class RecurringFindingsResponse(BaseModel):
    """Every recurrence cluster in the lookback window ending at as_of."""

    as_of: date
    window_start: date
    window_days: int
    min_findings: int
    total: int
    items: list[RecurringFindingCluster]
