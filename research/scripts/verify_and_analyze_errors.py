"""Verify baseline classification outputs and perform detailed error analysis."""

import json
import sys
from pathlib import Path
from typing import Any

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.metrics import (
    accuracy_score,
    balanced_accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
)

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from research.src.config import OUTPUTS_DIR


def verify_model_metrics(
    model_key: str,
    pred_col: str,
    correct_col: str,
    metrics_json: dict[str, Any],
    preds_df: pd.DataFrame,
    class_names: list[str],
) -> dict[str, Any]:
    """Recompute all metrics from test_predictions.csv and reconcile with classification_metrics.json."""
    y_true = preds_df["label"].to_numpy(dtype=np.int64)
    y_pred = preds_df[pred_col].to_numpy(dtype=np.int64)
    saved = metrics_json[model_key]

    recomputed_acc = float(accuracy_score(y_true, y_pred))
    recomputed_f1 = float(f1_score(y_true, y_pred, average="macro"))
    recomputed_bal = float(balanced_accuracy_score(y_true, y_pred))
    recomputed_cm = confusion_matrix(y_true, y_pred, labels=list(range(len(class_names))))
    recomputed_report = classification_report(
        y_true, y_pred, target_names=class_names, output_dict=True, zero_division=0
    )

    saved_cm = np.asarray(saved["confusion_matrix"], dtype=np.int64)
    diag_correct = int(np.trace(recomputed_cm))
    off_diag_errors = int(recomputed_cm.sum() - diag_correct)
    csv_errors = int((~preds_df[correct_col]).sum())

    discrepancies: list[str] = []
    if not np.isclose(recomputed_acc, saved["test_accuracy"], atol=1e-12):
        discrepancies.append(f"accuracy mismatch: {recomputed_acc} vs {saved['test_accuracy']}")
    if not np.isclose(recomputed_f1, saved["test_macro_f1"], atol=1e-12):
        discrepancies.append(f"macro_f1 mismatch: {recomputed_f1} vs {saved['test_macro_f1']}")
    if not np.isclose(recomputed_bal, saved["test_balanced_accuracy"], atol=1e-12):
        discrepancies.append(
            f"balanced_accuracy mismatch: {recomputed_bal} vs {saved['test_balanced_accuracy']}"
        )
    if not np.array_equal(recomputed_cm, saved_cm):
        discrepancies.append("confusion_matrix mismatch")
    if diag_correct + off_diag_errors != len(preds_df):
        discrepancies.append("confusion matrix sum != test sample count")
    if off_diag_errors != csv_errors:
        discrepancies.append(f"off-diagonal errors ({off_diag_errors}) != CSV errors ({csv_errors})")

    for cls_name in class_names:
        for metric_name in ("precision", "recall", "f1-score", "support"):
            v_recomp = float(recomputed_report[cls_name][metric_name])
            v_saved = float(saved["classification_report"][cls_name][metric_name])
            if not np.isclose(v_recomp, v_saved, atol=1e-12):
                discrepancies.append(f"{cls_name}.{metric_name}: {v_recomp} vs {v_saved}")

    # Extract confusion pairs
    confusion_pairs: list[dict[str, Any]] = []
    for i, true_cls in enumerate(class_names):
        for j, pred_cls in enumerate(class_names):
            if i != j and recomputed_cm[i, j] > 0:
                confusion_pairs.append(
                    {
                        "true_class": true_cls,
                        "pred_class": pred_cls,
                        "count": int(recomputed_cm[i, j]),
                    }
                )
    confusion_pairs.sort(key=lambda x: x["count"], reverse=True)

    return {
        "n_test": len(preds_df),
        "diag_correct": diag_correct,
        "off_diag_errors": off_diag_errors,
        "csv_errors": csv_errors,
        "recomputed_accuracy": recomputed_acc,
        "recomputed_macro_f1": recomputed_f1,
        "recomputed_balanced_accuracy": recomputed_bal,
        "cv_best_macro_f1": float(saved["cv_best_macro_f1"]),
        "cv_to_test_macro_f1_gap": float(saved["cv_best_macro_f1"] - recomputed_f1),
        "discrepancies": discrepancies,
        "confusion_pairs": confusion_pairs,
        "per_class": {
            cls_name: {
                "precision": float(recomputed_report[cls_name]["precision"]),
                "recall": float(recomputed_report[cls_name]["recall"]),
                "f1": float(recomputed_report[cls_name]["f1-score"]),
                "support": int(recomputed_report[cls_name]["support"]),
            }
            for cls_name in class_names
        },
    }


def plot_error_analysis(
    logreg_info: dict[str, Any],
    svm_info: dict[str, Any],
    class_names: list[str],
    output_path: Path,
) -> None:
    """Plot per-class F1 comparison and CV-vs-Test macro-F1 gap."""
    x = np.arange(len(class_names))
    width = 0.38

    f1_lr = [logreg_info["per_class"][c]["f1"] for c in class_names]
    f1_svm = [svm_info["per_class"][c]["f1"] for c in class_names]

    fig, (ax1, ax2) = plt.subplots(
        1, 2, figsize=(15, 5.2), gridspec_kw={"width_ratios": [2.4, 1.0]}
    )

    ax1.bar(x - width / 2, f1_lr, width, label="Logistic Regression", color="#1f77b4")
    ax1.bar(x + width / 2, f1_svm, width, label="SVM (RBF)", color="#ff7f0e")
    ax1.set_xticks(x)
    ax1.set_xticklabels(class_names, rotation=45, ha="right")
    ax1.set_ylim(0, 1.08)
    ax1.set_ylabel("Test F1-Score")
    ax1.set_title("Per-Class Test F1-Score (n=10 per class)")
    ax1.legend(loc="lower right")
    ax1.grid(axis="y", linestyle="--", alpha=0.35)

    models = ["Logistic Regression", "SVM (RBF)"]
    cv_scores = [logreg_info["cv_best_macro_f1"], svm_info["cv_best_macro_f1"]]
    test_scores = [logreg_info["recomputed_macro_f1"], svm_info["recomputed_macro_f1"]]
    mx = np.arange(len(models))
    ax2.bar(mx - 0.18, cv_scores, 0.35, label="5-Fold CV (Train n=300)", color="#2ca02c")
    ax2.bar(mx + 0.18, test_scores, 0.35, label="Held-Out Test (n=150)", color="#d62728")
    for idx, (cv_v, ts_v) in enumerate(zip(cv_scores, test_scores)):
        ax2.text(idx - 0.18, cv_v + 0.015, f"{cv_v:.3f}", ha="center", fontsize=8.5)
        ax2.text(idx + 0.18, ts_v + 0.015, f"{ts_v:.3f}", ha="center", fontsize=8.5)
    ax2.set_xticks(mx)
    ax2.set_xticklabels(models)
    ax2.set_ylim(0.75, 1.04)
    ax2.set_ylabel("Macro-F1")
    ax2.set_title("CV-to-Test Macro-F1 Gap")
    ax2.legend(loc="lower right", fontsize=8.5)
    ax2.grid(axis="y", linestyle="--", alpha=0.35)

    fig.tight_layout()
    fig.savefig(output_path, dpi=180, bbox_inches="tight")
    plt.close(fig)


def main() -> None:
    cls_dir = OUTPUTS_DIR / "classification"
    metrics_json = json.loads((cls_dir / "classification_metrics.json").read_text(encoding="utf-8"))
    preds_df = pd.read_csv(cls_dir / "test_predictions.csv")
    class_names: list[str] = metrics_json["class_names"]

    logreg_info = verify_model_metrics(
        "logistic_regression", "logreg_pred", "logreg_correct", metrics_json, preds_df, class_names
    )
    svm_info = verify_model_metrics(
        "svm", "svm_pred", "svm_correct", metrics_json, preds_df, class_names
    )

    # Compare model agreement on test predictions
    both_correct = int((preds_df["logreg_correct"] & preds_df["svm_correct"]).sum())
    both_wrong = int((~preds_df["logreg_correct"] & ~preds_df["svm_correct"]).sum())
    only_svm_correct = int((~preds_df["logreg_correct"] & preds_df["svm_correct"]).sum())
    only_lr_correct = int((preds_df["logreg_correct"] & ~preds_df["svm_correct"]).sum())
    same_pred = int((preds_df["logreg_pred"] == preds_df["svm_pred"]).sum())

    error_rows = preds_df[~preds_df["logreg_correct"] | ~preds_df["svm_correct"]][
        ["sample_id", "class_name", "logreg_pred_name", "svm_pred_name", "logreg_correct", "svm_correct"]
    ].to_dict(orient="records")

    plot_path = cls_dir / "per_class_f1_and_errors.png"
    plot_error_analysis(logreg_info, svm_info, class_names, plot_path)

    summary = {
        "reconciliation": {
            "logreg_discrepancies": logreg_info["discrepancies"],
            "svm_discrepancies": svm_info["discrepancies"],
        },
        "logistic_regression": logreg_info,
        "svm": svm_info,
        "model_comparison": {
            "identical_predictions": same_pred,
            "both_correct": both_correct,
            "both_wrong": both_wrong,
            "only_svm_correct": only_svm_correct,
            "only_logreg_correct": only_lr_correct,
        },
        "misclassified_samples": error_rows,
        "plot_path": str(plot_path),
    }

    summary_path = cls_dir / "error_analysis_summary.json"
    summary_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")

    # Write concise markdown report
    report_lines = [
        "# Baseline Classification Verification & Error Analysis",
        "",
        "## 1. Metric & Confusion Matrix Reconciliation",
        f"- **Test samples**: {len(preds_df)} (15 classes × 10 samples each)",
        f"- **Logistic Regression**: {logreg_info['diag_correct']}/{len(preds_df)} correct "
        f"({logreg_info['recomputed_accuracy']:.4f}), {logreg_info['off_diag_errors']} errors, "
        f"Macro-F1 `{logreg_info['recomputed_macro_f1']:.4f}`, Discrepancies: `{len(logreg_info['discrepancies'])}`",
        f"- **SVM (RBF)**: {svm_info['diag_correct']}/{len(preds_df)} correct "
        f"({svm_info['recomputed_accuracy']:.4f}), {svm_info['off_diag_errors']} errors, "
        f"Macro-F1 `{svm_info['recomputed_macro_f1']:.4f}`, Discrepancies: `{len(svm_info['discrepancies'])}`",
        "",
        "## 2. Logistic Regression vs. SVM Comparison",
        f"- **Prediction agreement**: `{same_pred}/150` identical predictions (`{same_pred / 150:.2%}`)",
        f"- **Both correct**: `{both_correct}` | **Both wrong**: `{both_wrong}` | "
        f"**Only SVM correct**: `{only_svm_correct}` | **Only LogReg correct**: `{only_lr_correct}`",
        "",
        "## 3. CV-to-Test Performance Gap",
        f"- **Logistic Regression**: CV Macro-F1 `{logreg_info['cv_best_macro_f1']:.4f}` -> "
        f"Test `{logreg_info['recomputed_macro_f1']:.4f}` (gap: `{logreg_info['cv_to_test_macro_f1_gap']:.4f}`)",
        f"- **SVM (RBF)**: CV Macro-F1 `{svm_info['cv_best_macro_f1']:.4f}` -> "
        f"Test `{svm_info['recomputed_macro_f1']:.4f}` (gap: `{svm_info['cv_to_test_macro_f1_gap']:.4f}`)",
        "",
        "## 4. Most Confused Classes (Zero Cross-Site Errors)",
        "- **LogReg confusions**: "
        + ", ".join(f"{c['true_class']}->{c['pred_class']} ({c['count']})" for c in logreg_info["confusion_pairs"]),
        "- **SVM confusions**: "
        + ", ".join(f"{c['true_class']}->{c['pred_class']} ({c['count']})" for c in svm_info["confusion_pairs"]),
    ]
    report_path = cls_dir / "error_analysis_report.md"
    report_path.write_text("\n".join(report_lines) + "\n", encoding="utf-8")

    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
