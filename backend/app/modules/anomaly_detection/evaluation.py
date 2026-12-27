"""Offline evaluation of the audit anomaly detector.

There are no ground-truth anomaly labels, so real-world accuracy cannot be
measured. This module answers a narrower, testable question: *if a known,
unusual pattern is planted in an audit, does the detector rank it near the
top?*

Each trial copies the real feature frame, overwrites a few audits with a named
scenario and scores the result. Planted audits are positives and every other
audit is a negative. Because the untouched audits already contain natural
outliers, precision is a conservative estimate.

Two simple baselines (mean and maximum absolute robust z-score) are scored on
the same trials. A model that cannot beat them is not earning its complexity,
and that is reported rather than hidden.

The evaluation never writes to the database and is not part of any API request.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date
from typing import Callable, Final, Sequence

import numpy as np
import pandas as pd
from scipy.stats import spearmanr
from sklearn.metrics import average_precision_score, roc_auc_score

from app.modules.anomaly_detection.detector import (
    CLIP_LIMIT,
    CONTAMINATION,
    RANDOM_STATE,
    detect_anomalies,
    normalize_features,
)
from app.modules.anomaly_detection.features import FEATURE_NAMES

DEFAULT_TRIALS: Final[int] = 30
DEFAULT_PLANTED: Final[int] = 5
SENSITIVITY_LEVELS: Final[tuple[float, ...]] = (0.05, 0.10, 0.15)
STABILITY_SEEDS: Final[tuple[int, ...]] = (0, 1, 2, 3, 4)

#: Values are set from the frame's own maxima so a planted audit is extreme but
#: still expressed in the units and bounds of the real features.
SCENARIOS: Final[dict[str, Callable[[pd.DataFrame], dict[str, float]]]] = {
    "remediation_breakdown": lambda frame: {
        "overdue_action_rate": 1.0,
        "mean_days_overdue": float(frame["mean_days_overdue"].max()),
        "blocked_action_count": float(frame["blocked_action_count"].max()) + 1.0,
    },
    "severity_concentration": lambda frame: {
        "finding_count": float(frame["finding_count"].max()) + 1.0,
        "high_critical_share": 1.0,
        "critical_unresolved_count": (
            float(frame["critical_unresolved_count"].max()) + 1.0
        ),
    },
    "control_failure": lambda frame: {
        "weak_control_finding_share": 1.0,
        "unactioned_finding_share": 1.0,
        "resolved_share": 0.0,
    },
}


@dataclass(frozen=True)
class MethodMetrics:
    """Mean and standard deviation of ranking metrics across trials."""

    method: str
    roc_auc_mean: float
    roc_auc_std: float
    average_precision_mean: float
    average_precision_std: float


@dataclass(frozen=True)
class EvaluationReport:
    as_of: date
    audits: int
    planted: int
    trials: int
    methods: tuple[MethodMetrics, ...]
    #: Precision and recall of the advisory flag against planted audits.
    flag_precision: float
    flag_recall: float
    #: Share of planted audits flagged, by scenario.
    recall_by_scenario: dict[str, float]
    #: Jaccard overlap of unmodified flags with the default contamination.
    contamination_overlap: dict[float, float]
    #: Lowest Spearman rank correlation with the default seed's scores.
    seed_rank_correlation: float


def plant_anomalies(
    frame: pd.DataFrame,
    *,
    planted: int,
    rng: np.random.Generator,
) -> tuple[pd.DataFrame, dict[int, str]]:
    """Return a modified copy and the scenario planted at each row position."""
    if not 0 < planted < len(frame):
        raise ValueError(
            f"planted must be between 1 and {len(frame) - 1}, got {planted}"
        )

    result = frame.reset_index(drop=True).copy()
    for feature in FEATURE_NAMES:
        result[feature] = result[feature].astype(float)

    names = tuple(SCENARIOS)
    positions = rng.choice(len(result), size=planted, replace=False)
    # Start at a random scenario so a small ``planted`` still covers them all
    # across trials.
    offset = int(rng.integers(len(names)))
    assigned: dict[int, str] = {}
    for index, position in enumerate(positions):
        name = names[(offset + index) % len(names)]
        for feature, value in SCENARIOS[name](frame).items():
            result.loc[int(position), feature] = value
        assigned[int(position)] = name
    return result, assigned


def _baseline_scores(frame: pd.DataFrame) -> dict[str, np.ndarray]:
    z = (
        normalize_features(frame)
        .z_scores.clip(-CLIP_LIMIT, CLIP_LIMIT)
        .abs()
        .to_numpy()
    )
    return {"mean_abs_z": z.mean(axis=1), "max_abs_z": z.max(axis=1)}


def _jaccard(left: set[str], right: set[str]) -> float:
    union = left | right
    return len(left & right) / len(union) if union else 1.0


def _flagged_refs(frame: pd.DataFrame, as_of: date, contamination: float) -> set[str]:
    detection = detect_anomalies(frame, as_of=as_of, contamination=contamination)
    return {audit.audit_ref for audit in detection.flagged}


def _seed_correlation(
    frame: pd.DataFrame, as_of: date, seeds: Sequence[int]
) -> float:
    def scores(seed: int) -> list[float]:
        detection = detect_anomalies(frame, as_of=as_of, random_state=seed)
        by_ref = {audit.audit_ref: audit.anomaly_score for audit in detection.audits}
        return [by_ref[ref] for ref in sorted(by_ref)]

    reference = scores(RANDOM_STATE)
    return min(
        float(spearmanr(reference, scores(seed)).statistic) for seed in seeds
    )


def evaluate_detector(
    frame: pd.DataFrame,
    *,
    as_of: date,
    trials: int = DEFAULT_TRIALS,
    planted: int = DEFAULT_PLANTED,
    seed: int = RANDOM_STATE,
) -> EvaluationReport:
    """Evaluate ranking, flagging and stability. Deterministic for a seed."""
    if trials < 1:
        raise ValueError("trials must be at least 1")

    rng = np.random.default_rng(seed)
    auc: dict[str, list[float]] = {}
    precision: dict[str, list[float]] = {}
    true_flags = 0
    all_flags = 0
    planted_by_scenario = dict.fromkeys(SCENARIOS, 0)
    caught_by_scenario = dict.fromkeys(SCENARIOS, 0)

    for _ in range(trials):
        trial, assigned = plant_anomalies(frame, planted=planted, rng=rng)
        labels = np.zeros(len(trial), dtype=int)
        labels[list(assigned)] = 1

        detection = detect_anomalies(trial, as_of=as_of)
        by_ref = {audit.audit_ref: audit for audit in detection.audits}
        ordered = [by_ref[str(ref)] for ref in trial["audit_ref"]]

        scores = {
            "isolation_forest": np.array([audit.anomaly_score for audit in ordered]),
            **_baseline_scores(trial),
        }
        for method, values in scores.items():
            auc.setdefault(method, []).append(float(roc_auc_score(labels, values)))
            precision.setdefault(method, []).append(
                float(average_precision_score(labels, values))
            )

        all_flags += sum(audit.is_anomaly for audit in ordered)
        for position, scenario in assigned.items():
            planted_by_scenario[scenario] += 1
            if ordered[position].is_anomaly:
                true_flags += 1
                caught_by_scenario[scenario] += 1

    baseline_flags = _flagged_refs(frame, as_of, CONTAMINATION)
    return EvaluationReport(
        as_of=as_of,
        audits=len(frame),
        planted=planted,
        trials=trials,
        methods=tuple(
            MethodMetrics(
                method=method,
                roc_auc_mean=float(np.mean(auc[method])),
                roc_auc_std=float(np.std(auc[method])),
                average_precision_mean=float(np.mean(precision[method])),
                average_precision_std=float(np.std(precision[method])),
            )
            for method in auc
        ),
        flag_precision=true_flags / all_flags if all_flags else 0.0,
        flag_recall=true_flags / (trials * planted),
        recall_by_scenario={
            name: caught_by_scenario[name] / count
            for name, count in planted_by_scenario.items()
            if count
        },
        contamination_overlap={
            level: _jaccard(baseline_flags, _flagged_refs(frame, as_of, level))
            for level in SENSITIVITY_LEVELS
        },
        seed_rank_correlation=_seed_correlation(frame, as_of, STABILITY_SEEDS),
    )
