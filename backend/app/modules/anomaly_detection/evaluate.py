"""Command line entry point for the offline detector evaluation.

    python -m app.modules.anomaly_detection.evaluate
    python -m app.modules.anomaly_detection.evaluate --as-of 2026-06-30 --json

Reads the configured database and never writes to it.
"""

from __future__ import annotations

import argparse
import json
from dataclasses import asdict
from datetime import date
from typing import Sequence

from app.core.config import settings
from app.modules.anomaly_detection.evaluation import (
    DEFAULT_PLANTED,
    DEFAULT_TRIALS,
    EvaluationReport,
    evaluate_detector,
)
from app.modules.anomaly_detection.features import build_feature_frame


def format_report(report: EvaluationReport) -> str:
    lines = [
        f"Planted-anomaly evaluation at {report.as_of.isoformat()}",
        (
            f"{report.audits} audits, {report.planted} planted per trial, "
            f"{report.trials} trials"
        ),
        "",
        f"{'method':<18}{'ROC-AUC':>16}{'avg precision':>18}",
    ]
    for item in report.methods:
        auc = f"{item.roc_auc_mean:.3f} +/- {item.roc_auc_std:.3f}"
        ap = f"{item.average_precision_mean:.3f} +/- {item.average_precision_std:.3f}"
        lines.append(f"{item.method:<18}{auc:>16}{ap:>18}")
    lines += [
        "",
        f"advisory flag: precision {report.flag_precision:.3f}, "
        f"recall {report.flag_recall:.3f}",
    ]
    lines += [
        f"  recall, {name}: {value:.3f}"
        for name, value in report.recall_by_scenario.items()
    ]
    lines.append("flag overlap with default contamination (Jaccard):")
    lines += [
        f"  {level:.2f}: {value:.2f}"
        for level, value in report.contamination_overlap.items()
    ]
    lines += [
        f"lowest rank correlation across seeds: {report.seed_rank_correlation:.3f}",
        "",
        "Planted patterns on synthetic data. Not a real-world accuracy measurement.",
    ]
    return "\n".join(lines)


def main(argv: Sequence[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument(
        "--as-of",
        type=date.fromisoformat,
        default=settings.synthetic_data_reference_date,
        help="Evaluation date (default: %(default)s)",
    )
    parser.add_argument("--trials", type=int, default=DEFAULT_TRIALS)
    parser.add_argument("--planted", type=int, default=DEFAULT_PLANTED)
    parser.add_argument("--json", action="store_true", help="Print JSON")
    args = parser.parse_args(argv)

    # Imported here so --help works without a reachable database.
    from app.db.session import SessionLocal

    with SessionLocal() as session:
        frame = build_feature_frame(session, args.as_of)
    if len(frame) <= args.planted:
        parser.error(
            f"only {len(frame)} eligible audits at {args.as_of.isoformat()}; "
            f"more than --planted ({args.planted}) are required"
        )

    report = evaluate_detector(
        frame, as_of=args.as_of, trials=args.trials, planted=args.planted
    )
    if args.json:
        print(json.dumps(asdict(report), default=str, indent=2))
    else:
        print(format_report(report))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
