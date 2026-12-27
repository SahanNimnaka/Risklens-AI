"""HTTP contract tests for the recurring findings endpoint."""

from __future__ import annotations

from datetime import date

import pytest
from fastapi.testclient import TestClient

from app.db.session import get_db
from app.main import app
from app.models.enums import (
    Department,
    FindingSeverity,
    FindingStatus,
    RootCauseCategory,
)
from tests.support import make_audit, make_finding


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
    finance = make_audit()
    second = make_audit(audit_ref="AUD-TEST-0002")
    it = make_audit(audit_ref="AUD-TEST-0003", department=Department.IT)
    db_session.add_all([finance, second, it])
    db_session.flush()

    def add(ref, audit, day, **overrides):
        values = {"identified_date": day, **overrides}
        db_session.add(make_finding(finding_ref=ref, audit_id=audit.id, **values))

    add("FND-A", finance, date(2026, 6, 1), severity=FindingSeverity.CRITICAL)
    add("FND-B", second, date(2026, 7, 1), status=FindingStatus.RESOLVED)
    add("FND-C", second, date(2026, 8, 1))
    add("FND-D", second, date(2026, 9, 1))
    # Outside the 180-day window ending 2026-10-31.
    add("FND-OLD", finance, date(2026, 1, 20))
    for index in range(3):
        add(
            f"FND-IT-{index}",
            it,
            date(2026, 9, index + 1),
            root_cause_category=RootCauseCategory.HUMAN_ERROR,
        )
    # Only two findings share this cause, so it is not a cluster.
    for index in range(2):
        add(
            f"FND-PAIR-{index}",
            it,
            date(2026, 9, index + 1),
            root_cause_category=RootCauseCategory.DATA_QUALITY,
        )
    db_session.flush()


def test_clusters_are_ranked_and_summarised(client, seeded):
    payload = client.get("/recurring-findings").json()

    assert payload["total"] == 2
    assert payload["window_start"] == "2026-05-05"
    assert (payload["window_days"], payload["min_findings"]) == (180, 3)

    first, second = payload["items"]
    assert (first["department"], first["root_cause_category"]) == (
        "finance",
        "process_gap",
    )
    assert first["finding_count"] == 4
    assert first["unresolved_count"] == 3
    assert first["high_critical_count"] == 1
    assert first["audit_count"] == 2
    assert first["first_identified"] == "2026-06-01"
    assert first["last_identified"] == "2026-09-01"
    assert first["rule_points"] == 10
    assert [item["finding_ref"] for item in first["findings"]] == [
        "FND-D",
        "FND-C",
        "FND-B",
        "FND-A",
    ]
    assert second["finding_count"] == 3


def test_cluster_points_match_the_risk_engine(client, seeded):
    clusters = client.get("/recurring-findings").json()["items"]
    breakdown = client.get("/risk/summary").json()["breakdown"]
    rule4 = next(row for row in breakdown if row["rule_id"] == "R4_repeated_findings")

    assert len(clusters) == rule4["hits"]
    assert sum(item["rule_points"] for item in clusters) == rule4["points"]


@pytest.mark.parametrize(
    ("params", "expected"),
    [
        ({"department": "it"}, ["human_error"]),
        ({"root_cause": "process_gap"}, ["process_gap"]),
        ({"department": "it", "root_cause": "process_gap"}, []),
    ],
)
def test_filters(client, seeded, params, expected):
    payload = client.get("/recurring-findings", params=params).json()
    assert [item["root_cause_category"] for item in payload["items"]] == expected


def test_empty_database_returns_no_clusters(client):
    payload = client.get("/recurring-findings").json()
    assert (payload["total"], payload["items"]) == (0, [])
