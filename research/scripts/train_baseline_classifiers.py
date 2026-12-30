"""Baseline Logistic Regression and SVM classification on FoMo4Wheat CLS features."""

import json
import sys
from pathlib import Path
from typing import Any

import joblib
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    ConfusionMatrixDisplay,
    accuracy_score,
    balanced_accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
)
from sklearn.model_selection import GridSearchCV, StratifiedKFold
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from research.src.config import OUTPUTS_DIR

RANDOM_STATE = 42


def evaluate_model(
    name: str,
    estimator: Pipeline,
    x_test: np.ndarray,
    y_test: np.ndarray,
    class_names: list[str],
) -> tuple[dict[str, Any], np.ndarray, np.ndarray]:
    """Evaluate a fitted pipeline on the held-out test set."""
    y_pred = estimator.predict(x_test)
    acc = float(accuracy_score(y_test, y_pred))
    macro_f1 = float(f1_score(y_test, y_pred, average="macro"))
    bal_acc = float(balanced_accuracy_score(y_test, y_pred))
    cls_report_dict = classification_report(
        y_test,
        y_pred,
        target_names=class_names,
        output_dict=True,
        zero_division=0,
    )
    cls_report_text = classification_report(
        y_test,
        y_pred,
        target_names=class_names,
        digits=4,
        zero_division=0,
    )
    cm = confusion_matrix(y_test, y_pred, labels=list(range(len(class_names))))

    metrics = {
        "model": name,
        "test_accuracy": acc,
        "test_macro_f1": macro_f1,
        "test_balanced_accuracy": bal_acc,
        "classification_report": cls_report_dict,
        "classification_report_text": cls_report_text,
        "confusion_matrix": cm.tolist(),
    }
    return metrics, y_pred, cm


def plot_confusion_matrices(
    cm_logreg: np.ndarray,
    cm_svm: np.ndarray,
    acc_logreg: float,
    acc_svm: float,
    class_names: list[str],
    output_path: Path,
) -> None:
    """Plot side-by-side 15-class test confusion matrices."""
    fig, axes = plt.subplots(1, 2, figsize=(18, 7.5))

    disp1 = ConfusionMatrixDisplay(confusion_matrix=cm_logreg, display_labels=class_names)
    disp1.plot(ax=axes[0], cmap="Blues", colorbar=False, xticks_rotation=45)
    axes[0].set_title(f"Logistic Regression (Test Acc: {acc_logreg:.4f})")

    disp2 = ConfusionMatrixDisplay(confusion_matrix=cm_svm, display_labels=class_names)
    disp2.plot(ax=axes[1], cmap="Blues", colorbar=False, xticks_rotation=45)
    axes[1].set_title(f"SVM (Test Acc: {acc_svm:.4f})")

    fig.suptitle("FoMo4Wheat Base CLS Baseline — Test Set Confusion Matrices (n=150)", fontsize=13)
    fig.tight_layout()
    fig.savefig(output_path, dpi=180, bbox_inches="tight")
    plt.close(fig)


def main() -> None:
    features_dir = OUTPUTS_DIR / "features"
    out_dir = OUTPUTS_DIR / "classification"
    out_dir.mkdir(parents=True, exist_ok=True)

    cls_features = np.load(features_dir / "cls_features.npy")
    labels = np.load(features_dir / "labels.npy")
    metadata_df = pd.read_csv(features_dir / "metadata.csv")

    if cls_features.shape != (450, 768) or labels.shape != (450,) or len(metadata_df) != 450:
        raise ValueError("Unexpected feature or metadata dimensions")
    if not np.array_equal(metadata_df["label"].to_numpy(dtype=np.int64), labels):
        raise ValueError("labels.npy does not match metadata.csv")

    # Preserve canonical class order 0..14
    label_to_name = (
        metadata_df[["label", "class_name"]]
        .drop_duplicates()
        .sort_values("label")
    )
    class_names = label_to_name["class_name"].tolist()

    train_mask = (metadata_df["split"] == "train").to_numpy()
    test_mask = (metadata_df["split"] == "test").to_numpy()

    x_train, y_train = cls_features[train_mask], labels[train_mask]
    x_test, y_test = cls_features[test_mask], labels[test_mask]

    if x_train.shape != (300, 768) or x_test.shape != (150, 768):
        raise ValueError(f"Unexpected split shapes: train={x_train.shape}, test={x_test.shape}")

    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=RANDOM_STATE)

    # 1. Logistic Regression (preprocessing fit strictly inside CV / train)
    logreg_pipe = Pipeline(
        [
            ("scaler", StandardScaler()),
            ("clf", LogisticRegression(max_iter=2000, random_state=RANDOM_STATE)),
        ]
    )
    logreg_grid = GridSearchCV(
        estimator=logreg_pipe,
        param_grid={"clf__C": [0.01, 0.1, 1.0, 10.0, 100.0]},
        cv=cv,
        scoring="f1_macro",
        n_jobs=1,
        refit=True,
    )
    logreg_grid.fit(x_train, y_train)

    # 2. SVM (preprocessing fit strictly inside CV / train)
    svm_pipe = Pipeline(
        [
            ("scaler", StandardScaler()),
            ("clf", SVC(probability=True, random_state=RANDOM_STATE)),
        ]
    )
    svm_grid = GridSearchCV(
        estimator=svm_pipe,
        param_grid={
            "clf__kernel": ["linear", "rbf"],
            "clf__C": [0.1, 1.0, 10.0, 100.0],
        },
        cv=cv,
        scoring="f1_macro",
        n_jobs=1,
        refit=True,
    )
    svm_grid.fit(x_train, y_train)

    # Evaluate selected models on held-out test split
    logreg_metrics, logreg_pred, cm_logreg = evaluate_model(
        "LogisticRegression", logreg_grid.best_estimator_, x_test, y_test, class_names
    )
    svm_metrics, svm_pred, cm_svm = evaluate_model(
        "SVM", svm_grid.best_estimator_, x_test, y_test, class_names
    )

    logreg_metrics["cv_best_macro_f1"] = float(logreg_grid.best_score_)
    logreg_metrics["cv_best_params"] = logreg_grid.best_params_
    svm_metrics["cv_best_macro_f1"] = float(svm_grid.best_score_)
    svm_metrics["cv_best_params"] = svm_grid.best_params_

    # Save trained pipelines
    logreg_model_path = out_dir / "logreg_model.joblib"
    svm_model_path = out_dir / "svm_model.joblib"
    joblib.dump(logreg_grid.best_estimator_, logreg_model_path)
    joblib.dump(svm_grid.best_estimator_, svm_model_path)

    # Save test predictions
    test_meta = metadata_df[test_mask].copy().reset_index(drop=True)
    test_meta["logreg_pred"] = logreg_pred
    test_meta["logreg_pred_name"] = [class_names[i] for i in logreg_pred]
    test_meta["logreg_correct"] = test_meta["label"] == test_meta["logreg_pred"]
    test_meta["svm_pred"] = svm_pred
    test_meta["svm_pred_name"] = [class_names[i] for i in svm_pred]
    test_meta["svm_correct"] = test_meta["label"] == test_meta["svm_pred"]
    preds_path = out_dir / "test_predictions.csv"
    test_meta.to_csv(preds_path, index=False)

    # Save confusion matrix visualization
    cm_plot_path = out_dir / "confusion_matrices.png"
    plot_confusion_matrices(
        cm_logreg=cm_logreg,
        cm_svm=cm_svm,
        acc_logreg=logreg_metrics["test_accuracy"],
        acc_svm=svm_metrics["test_accuracy"],
        class_names=class_names,
        output_path=cm_plot_path,
    )

    results = {
        "n_train": int(x_train.shape[0]),
        "n_test": int(x_test.shape[0]),
        "n_classes": len(class_names),
        "class_names": class_names,
        "cv_folds": 5,
        "cv_scoring": "f1_macro",
        "logistic_regression": logreg_metrics,
        "svm": svm_metrics,
        "saved_files": {
            "logreg_model": str(logreg_model_path),
            "svm_model": str(svm_model_path),
            "test_predictions": str(preds_path),
            "confusion_matrices": str(cm_plot_path),
        },
    }

    metrics_path = out_dir / "classification_metrics.json"
    metrics_path.write_text(json.dumps(results, indent=2), encoding="utf-8")

    print("=== 5-Fold Stratified CV (Train n=300) ===")
    print(f"LogisticRegression best macro-F1: {logreg_metrics['cv_best_macro_f1']:.4f} | params: {logreg_metrics['cv_best_params']}")
    print(f"SVM                best macro-F1: {svm_metrics['cv_best_macro_f1']:.4f} | params: {svm_metrics['cv_best_params']}")
    print("\n=== Test Set Evaluation (n=150) ===")
    print(
        f"LogisticRegression -> Accuracy: {logreg_metrics['test_accuracy']:.4f} | "
        f"Macro-F1: {logreg_metrics['test_macro_f1']:.4f} | "
        f"Balanced Acc: {logreg_metrics['test_balanced_accuracy']:.4f}"
    )
    print(
        f"SVM                -> Accuracy: {svm_metrics['test_accuracy']:.4f} | "
        f"Macro-F1: {svm_metrics['test_macro_f1']:.4f} | "
        f"Balanced Acc: {svm_metrics['test_balanced_accuracy']:.4f}"
    )
    print("\n--- LogisticRegression Classification Report (Test) ---")
    print(logreg_metrics["classification_report_text"])
    print("--- SVM Classification Report (Test) ---")
    print(svm_metrics["classification_report_text"])


if __name__ == "__main__":
    main()
