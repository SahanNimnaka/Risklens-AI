"""Supervised model training and comparison.

Selection rule (the reason this module exists): a model's primary metric is
*maximized* for every supported task. R² for regression and F1 for
classification are both "higher is better", so both use the same descending
order. A candidate whose primary metric is missing or invalid is never allowed
to outrank one with a valid metric, and an all-invalid candidate set produces a
controlled error instead of an arbitrary winner.
"""

from __future__ import annotations

import math
import numbers
from typing import Any, Mapping, Sequence

from sklearn.base import clone
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.metrics import accuracy_score, f1_score, mean_squared_error, r2_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

#: Primary metric used to rank candidates for each supported task.
PRIMARY_METRIC_BY_TASK: dict[str, str] = {
    "classification": "f1",
    "regression": "r2",
}


class NoValidPrimaryMetricError(ValueError):
    """Raised when no candidate produced a usable primary metric."""


def _metric_name(task: str) -> str:
    try:
        return PRIMARY_METRIC_BY_TASK[task]
    except (KeyError, TypeError):
        expected = ", ".join(sorted(PRIMARY_METRIC_BY_TASK))
        raise ValueError(
            f"Unsupported task {task!r}; expected one of: {expected}"
        ) from None


def _coerce_metric(value: Any) -> float | None:
    """Return a finite float, or ``None`` for any missing/invalid value."""
    if isinstance(value, bool) or not isinstance(value, numbers.Real):
        return None
    try:
        number = float(value)
    except (TypeError, ValueError, OverflowError):
        return None
    return number if math.isfinite(number) else None


def _primary_score(result: Any, metric_name: str) -> float | None:
    """Read the primary metric from a result dict (nested or flat)."""
    if isinstance(result, Mapping):
        metrics = result.get("metrics")
        if isinstance(metrics, Mapping):
            return _coerce_metric(metrics.get(metric_name))
        return _coerce_metric(result.get(metric_name))
    return _coerce_metric(getattr(result, metric_name, None))


def rank_models(results: Sequence[Any], task: str) -> list[Any]:
    """Return candidates best-first, with missing/invalid metrics last.

    Sorting is always descending: higher F1 and higher R² are both better.
    Ties keep their original relative order, so ranking is deterministic.
    """
    metric_name = _metric_name(task)
    decorated: list[tuple[bool, float, int, Any]] = []
    for index, result in enumerate(results):
        score = _primary_score(result, metric_name)
        decorated.append(
            (
                score is not None,
                score if score is not None else -math.inf,
                -index,
                result,
            )
        )
    # Descending on (has valid score, score, -index).
    decorated.sort(key=lambda item: (item[0], item[1], item[2]), reverse=True)
    return [item[3] for item in decorated]


def select_best_model(results: Sequence[Any], task: str) -> Any:
    """Return the candidate with the highest valid primary metric."""
    metric_name = _metric_name(task)
    ranked = rank_models(results, task)
    if not ranked:
        raise NoValidPrimaryMetricError(
            f"No model candidates were provided for task {task!r}."
        )

    best = ranked[0]
    if _primary_score(best, metric_name) is None:
        raise NoValidPrimaryMetricError(
            "No candidate produced a valid "
            f"{metric_name!r} primary metric for task {task!r}."
        )
    return best


def _default_candidates(task: str) -> dict[str, Any]:
    """Small deterministic candidate pool for callers that do not supply one."""
    if task == "classification":
        return {
            "logistic_regression": Pipeline(
                [
                    ("imputer", SimpleImputer(strategy="median")),
                    ("scaler", StandardScaler()),
                    ("estimator", LogisticRegression(max_iter=1000, random_state=42)),
                ]
            ),
            "random_forest": RandomForestClassifier(
                n_estimators=200, random_state=42, n_jobs=1
            ),
        }
    return {
        "linear_regression": Pipeline(
            [
                ("imputer", SimpleImputer(strategy="median")),
                ("scaler", StandardScaler()),
                ("estimator", LinearRegression()),
            ]
        ),
        "random_forest": RandomForestRegressor(
            n_estimators=200, random_state=42, n_jobs=1
        ),
    }


def _evaluate(task: str, y_true: Any, y_pred: Any) -> dict[str, float]:
    if task == "classification":
        return {
            "f1": float(f1_score(y_true, y_pred, zero_division=0)),
            "accuracy": float(accuracy_score(y_true, y_pred)),
        }
    return {
        "r2": float(r2_score(y_true, y_pred)),
        "rmse": float(math.sqrt(mean_squared_error(y_true, y_pred))),
    }


def train_and_compare(
    X_train: Any,
    X_test: Any,
    y_train: Any,
    y_test: Any,
    *,
    task: str = "classification",
    candidates: Mapping[str, Any] | None = None,
) -> dict[str, Any]:
    """Train each candidate, score it, and return a best-first comparison.

    A candidate that fails to train or produce predictions is recorded with a
    missing primary metric and an ``error`` message; it cannot become the best
    model. If every candidate is unusable, ``NoValidPrimaryMetricError`` is
    raised with an explicit message.
    """
    metric_name = _metric_name(task)
    estimators = (
        dict(candidates) if candidates is not None else _default_candidates(task)
    )
    if not estimators:
        raise NoValidPrimaryMetricError(
            f"No model candidates were provided for task {task!r}."
        )

    records: list[dict[str, Any]] = []
    fitted: dict[str, Any] = {}
    for name, estimator in estimators.items():
        try:
            model = clone(estimator)
            model.fit(X_train, y_train)
            metrics: dict[str, Any] = _evaluate(task, y_test, model.predict(X_test))
            error: str | None = None
        except Exception as exc:  # Keep a broken candidate out of selection.
            model = None
            metrics = {metric_name: None}
            error = f"{type(exc).__name__}: {exc}"
        fitted[name] = model
        records.append({"name": name, "metrics": metrics, "error": error})

    ranked = rank_models(records, task)
    best = select_best_model(ranked, task)
    return {
        "task": task,
        "primary_metric": metric_name,
        "models": [
            {
                "name": record["name"],
                "metrics": record["metrics"],
                "error": record["error"],
            }
            for record in ranked
        ],
        "best_model": best["name"],
        "best_score": _primary_score(best, metric_name),
        "estimators": fitted,
    }
