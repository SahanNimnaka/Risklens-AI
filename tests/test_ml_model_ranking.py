"""Regression coverage for model ranking in :mod:`services.ml`.

The primary metric is maximized for every task; missing or invalid metrics are
never eligible for selection. These tests pin that behaviour independently of
the real estimators used by the application.
"""

from __future__ import annotations

import numpy as np
import pytest
from sklearn.base import BaseEstimator

from services.ml import (
    NoValidPrimaryMetricError,
    rank_models,
    select_best_model,
    train_and_compare,
)


class FixedClassifier(BaseEstimator):
    """Deterministic classifier used to control F1 scores exactly."""

    def __init__(self, predictions):
        self.predictions = predictions

    def fit(self, X, y=None):
        return self

    def predict(self, X):
        return np.asarray(self.predictions)


class FixedRegressor(BaseEstimator):
    """Deterministic regressor used to control R² scores exactly."""

    def __init__(self, predictions):
        self.predictions = predictions

    def fit(self, X, y=None):
        return self

    def predict(self, X):
        return np.asarray(self.predictions, dtype=float)


class FailingEstimator(BaseEstimator):
    """Candidate that produces no metric at all."""

    def fit(self, X, y=None):
        raise RuntimeError("training failed")

    def predict(self, X):
        raise RuntimeError("prediction failed")


def test_classification_selects_highest_f1():
    X = np.array([[0], [1], [2], [3]])
    y = np.array([0, 1, 1, 0])
    candidates = {
        "worst": FixedClassifier([0, 0, 0, 0]),
        "middle": FixedClassifier([0, 1, 0, 0]),
        "best": FixedClassifier([0, 1, 1, 0]),
    }

    result = train_and_compare(
        X, X, y, y, task="classification", candidates=candidates
    )

    assert result["primary_metric"] == "f1"
    assert result["best_model"] == "best"
    assert result["best_score"] == pytest.approx(1.0)
    assert [model["name"] for model in result["models"]] == [
        "best",
        "middle",
        "worst",
    ]
    assert [model["metrics"]["f1"] for model in result["models"]] == pytest.approx(
        [1.0, 2.0 / 3.0, 0.0]
    )


def test_regression_selects_highest_r2():
    X = np.array([[0], [1], [2], [3]])
    y = np.array([0.0, 1.0, 2.0, 3.0])
    candidates = {
        "worst": FixedRegressor([1.5, 1.5, 1.5, 1.5]),
        "middle": FixedRegressor([0.5, 1.5, 1.5, 3.0]),
        "best": FixedRegressor([0.0, 1.0, 2.0, 3.0]),
    }

    result = train_and_compare(X, X, y, y, task="regression", candidates=candidates)

    assert result["primary_metric"] == "r2"
    assert result["best_model"] == "best"
    assert result["best_score"] == pytest.approx(1.0)
    assert [model["name"] for model in result["models"]] == [
        "best",
        "middle",
        "worst",
    ]
    assert result["models"][-1]["metrics"]["r2"] == pytest.approx(0.0)


@pytest.mark.parametrize(
    "missing_value",
    [None, float("nan"), float("inf"), float("-inf"), "invalid", True],
)
def test_missing_or_invalid_metric_never_beats_valid_metric(missing_value):
    results = [
        {"name": "missing", "metrics": {"f1": missing_value}},
        {"name": "valid", "metrics": {"f1": 0.42}},
    ]

    assert select_best_model(results, "classification")["name"] == "valid"
    assert [model["name"] for model in rank_models(results, "classification")] == [
        "valid",
        "missing",
    ]


def test_absent_metric_key_is_treated_as_missing():
    results = [
        {"name": "absent", "metrics": {}},
        {"name": "valid", "metrics": {"r2": -0.1}},
    ]

    assert select_best_model(results, "regression")["name"] == "valid"


def test_failing_candidate_is_not_selected_when_valid_model_exists():
    X = np.array([[0], [1], [2], [3]])
    y = np.array([0, 1, 1, 0])
    candidates = {
        "broken": FailingEstimator(),
        "valid": FixedClassifier([0, 0, 0, 0]),
    }

    result = train_and_compare(
        X, X, y, y, task="classification", candidates=candidates
    )

    assert result["best_model"] == "valid"
    assert [model["name"] for model in result["models"]] == ["valid", "broken"]
    assert result["models"][-1]["metrics"]["f1"] is None
    assert "training failed" in result["models"][-1]["error"]


@pytest.mark.parametrize("task", ["classification", "regression"])
def test_all_candidates_with_invalid_metrics_raise_controlled_error(task):
    metric = "f1" if task == "classification" else "r2"
    results = [
        {"name": "none", "metrics": {metric: None}},
        {"name": "nan", "metrics": {metric: float("nan")}},
        {"name": "empty", "metrics": {}},
    ]

    with pytest.raises(NoValidPrimaryMetricError, match=metric):
        select_best_model(results, task)


def test_train_and_compare_raises_when_every_candidate_fails():
    X = np.array([[0], [1]])
    y = np.array([0, 1])

    with pytest.raises(
        NoValidPrimaryMetricError, match="No candidate produced a valid"
    ):
        train_and_compare(
            X,
            X,
            y,
            y,
            task="classification",
            candidates={"a": FailingEstimator(), "b": FailingEstimator()},
        )


def test_empty_candidate_set_raises_controlled_error():
    with pytest.raises(NoValidPrimaryMetricError, match="No model candidates"):
        select_best_model([], "regression")
