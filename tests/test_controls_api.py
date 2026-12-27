"""HTTP contract tests for the controls endpoint."""

from __future__ import annotations

from datetime import date

import pytest
from fastapi.testclient import TestClient

from app.db.session import get_db
from app.main import app
from app.models.enums import (
    ControlEffectiveness,
    ControlStatus,
    Department,
    FindingSeverity,
    FindingStatus,
)
from tests.support import make_audit, make_control, make_finding


@pytest.fixture
def client(db_session):
    app.dependency_overrides[get_db] = lambda: db_session
    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()


@pytest.fixture
def seeded(db_session):
    audit = make_audit()
    weak = make_control(
        control_ref="CTL-WEAK",
        name="Vendor approval",
        effectiveness=ControlEffectiveness.INEFFECTIVE,
    )
    partial = make_control(
        control_ref="CTL-PART",
        department=Department.IT,
        effectiveness=ControlEffectiveness.PARTIALLY_EFFECTIVE,
    )
    retired = make_control(
        control_ref="CTL-RETIRED",
        status=ControlStatus.RETIRED,
        effectiveness=ControlEffectiveness.INEFFECTIVE,
    )
    db_session.add_all([audit, weak, partial, retired])
    db_session.flush()
    db_session.add_all(
        [
            make_finding(
                finding_ref="FND-1",
                audit_id=audit.id,
                control_id=weak.id,
                severity=FindingSeverity.CRITICAL,
            ),
            make_finding(
                finding_ref="FND-2",
                audit_id=audit.id,
                control_id=weak.id,
                status=FindingStatus.RESOLVED,
            ),
            make_finding(
                finding_ref="FND-FUTURE",
                audit_id=audit.id,
                control_id=weak.id,
                identified_date=date(2026, 12, 1),
            ),
            make_finding(finding_ref="FND-NONE", audit_id=audit.id),
        ]
    )
    db_session.flush()


def _refs(response) -> list[str]:
    assert response.status_code == 200
    payload = response.json()
    assert payload["total"] == len(payload["items"])
    return [item["control_ref"] for item in payload["items"]]


def test_controls_are_ranked_by_weakness_with_linked_counts(client, seeded):
    response = client.get("/controls")
    assert _refs(response) == ["CTL-WEAK", "CTL-PART", "CTL-RETIRED"]

    weak, partial, retired = response.json()["items"]
    assert (weak["is_weak"], weak["rule_points"]) == (True, 15)
    assert weak["finding_count"] == 2
    assert weak["open_finding_count"] == 1
    assert weak["high_critical_finding_count"] == 1
    assert (partial["is_weak"], partial["rule_points"]) == (True, 6)
    # An ineffective but retired control is outside Rule 6.
    assert (retired["is_weak"], retired["rule_points"]) == (False, 0)


def test_control_points_match_the_risk_engine(client, seeded):
    controls = client.get("/controls").json()["items"]
    breakdown = client.get("/risk/summary").json()["breakdown"]
    rule6 = next(row for row in breakdown if row["rule_id"] == "R6_weak_control")

    assert sum(item["rule_points"] for item in controls) == rule6["points"]
    assert sum(item["is_weak"] for item in controls) == rule6["hits"]


@pytest.mark.parametrize(
    ("params", "expected"),
    [
        ({"department": "it"}, ["CTL-PART"]),
        ({"status": "retired"}, ["CTL-RETIRED"]),
        ({"effectiveness": "ineffective"}, ["CTL-WEAK", "CTL-RETIRED"]),
        ({"weak": "true"}, ["CTL-WEAK", "CTL-PART"]),
        ({"weak": "false"}, ["CTL-RETIRED"]),
        ({"category": "training_awareness"}, []),
        ({"search": "VENDOR"}, ["CTL-WEAK"]),
    ],
)
def test_control_filters(client, seeded, params, expected):
    assert _refs(client.get("/controls", params=params)) == expected


def test_test_date_after_as_of_is_withheld(client, seeded):
    before = client.get("/controls", params={"as_of": "2026-02-01"}).json()
    assert all(item["last_tested_date"] is None for item in before["items"])
    assert all(item["days_since_tested"] is None for item in before["items"])

    after = client.get("/controls", params={"as_of": "2026-03-11"}).json()
    assert after["items"][0]["days_since_tested"] == 10


def test_unknown_enum_is_rejected(client):
    assert client.get("/controls", params={"status": "nope"}).status_code == 422


def test_findings_can_be_filtered_by_control(client, seeded):
    payload = client.get("/findings", params={"control_ref": "CTL-WEAK"}).json()
    assert {item["finding_ref"] for item in payload["items"]} == {"FND-1", "FND-2"}
