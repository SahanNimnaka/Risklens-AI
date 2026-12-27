"""Tests for the offline planted-anomaly evaluation."""

from __future__ import annotations

from datetime import date

import numpy as np
import pandas as pd
import pytest

from app.modules.anomaly_detection.evaluation import (
    SCENARIOS,
    evaluate_detector,
    plant_anomalies,
)
from app.modules.anomaly_detection.features import FEATURE_NAMES

AS_OF = date(2026, 10, 31)


@pytest.fixture
def frame() -> pd.DataFrame:
    """Forty ordinary audits: small variation, no built-in extremes."""
    rng = np.random.default_rng(7)
    data = {name: rng.uniform(0.3, 0.6, size=40) for name in FEATURE_NAMES}
    return pd.DataFrame(
        {
            "audit_ref": [f"AUD-{index:03d}" for index in range(40)],
            "department": ["finance", "it"] * 20,
            "audit_title": "Synthetic audit",
            **data,
        }
    )


def test_planting_changes_only_the_selected_rows(frame):
    original = frame.copy(deep=True)
    changed, assigned = plant_anomalies(
        frame, planted=4, rng=np.random.default_rng(1)
    )

    pd.testing.assert_frame_equal(frame, original)
    assert len(assigned) == 4
    untouched = [index for index in range(len(frame)) if index not in assigned]
    pd.testing.assert_frame_equal(changed.loc[untouched], original.loc[untouched])
    for position, scenario in assigned.items():
        for feature, value in SCENARIOS[scenario](original).items():
            assert changed.loc[position, feature] == value


@pytest.mark.parametrize("planted", [0, 40])
def test_planting_rejects_impossible_counts(frame, planted):
    with pytest.raises(ValueError, match="planted must be between"):
        plant_anomalies(frame, planted=planted, rng=np.random.default_rng(1))


def test_evaluation_is_deterministic_and_recovers_clear_anomalies(frame):
    first = evaluate_detector(frame, as_of=AS_OF, trials=3, planted=3)
    second = evaluate_detector(frame, as_of=AS_OF, trials=3, planted=3)

    assert first == second
    forest = next(m for m in first.methods if m.method == "isolation_forest")
    assert forest.roc_auc_mean > 0.9
    assert first.contamination_overlap[0.10] == 1.0
    assert {m.method for m in first.methods} == {
        "isolation_forest",
        "mean_abs_z",
        "max_abs_z",
    }


def test_evaluation_requires_a_trial(frame):
    with pytest.raises(ValueError, match="trials"):
        evaluate_detector(frame, as_of=AS_OF, trials=0)
