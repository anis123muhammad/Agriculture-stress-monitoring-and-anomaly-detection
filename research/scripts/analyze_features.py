"""Analyze extracted FoMo4Wheat CLS features and perform train-fit PCA."""

import json
import sys
from pathlib import Path
from typing import Any

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.decomposition import PCA

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from research.src.config import OUTPUTS_DIR


def compute_array_stats(arr: np.ndarray) -> dict[str, Any]:
    """Compute summary statistics and L2 norms for a 2D feature matrix."""
    norms = np.linalg.norm(arr, axis=1)
    return {
        "shape": list(arr.shape),
        "dtype": str(arr.dtype),
        "nan_count": int(np.isnan(arr).sum()),
        "inf_count": int(np.isinf(arr).sum()),
        "global_mean": float(np.mean(arr)),
        "global_std": float(np.std(arr)),
        "global_min": float(np.min(arr)),
        "global_max": float(np.max(arr)),
        "l2_norm_mean": float(np.mean(norms)),
        "l2_norm_std": float(np.std(norms)),
        "l2_norm_min": float(np.min(norms)),
        "l2_norm_max": float(np.max(norms)),
    }


def plot_2d_pca(
    coords_df: pd.DataFrame,
    explained_var_ratio: np.ndarray,
    output_path: Path,
) -> None:
    """Generate a labelled 2D PCA plot showing all 15 classes and train/test split."""
    classes = sorted(coords_df["class_name"].unique().tolist())
    cmap = plt.get_cmap("tab20", len(classes))

    fig, ax = plt.subplots(figsize=(12, 8.5))

    for idx, cls_name in enumerate(classes):
        color = cmap(idx)
        cls_df = coords_df[coords_df["class_name"] == cls_name]
        train_df = cls_df[cls_df["split"] == "train"]
        test_df = cls_df[cls_df["split"] == "test"]

        ax.scatter(
            train_df["pc1"],
            train_df["pc2"],
            c=[color],
            marker="o",
            s=42,
            alpha=0.82,
            edgecolors="none",
            label=cls_name,
        )
        ax.scatter(
            test_df["pc1"],
            test_df["pc2"],
            c=[color],
            marker="^",
            s=58,
            alpha=0.95,
            edgecolors="black",
            linewidths=0.6,
        )

        # Label class centroid using all samples of the class for readability
        cx = cls_df["pc1"].mean()
        cy = cls_df["pc2"].mean()
        ax.text(
            cx,
            cy,
            cls_name,
            fontsize=8,
            fontweight="bold",
            ha="center",
            va="center",
            bbox=dict(boxstyle="round,pad=0.18", fc="white", ec=color, alpha=0.75, lw=0.8),
        )

    # Split marker legend (separate from class color legend)
    split_handles = [
        plt.Line2D([0], [0], marker="o", color="w", markerfacecolor="gray", markersize=7, label="Train (fit, n=300)"),
        plt.Line2D(
            [0],
            [0],
            marker="^",
            color="w",
            markerfacecolor="gray",
            markeredgecolor="black",
            markersize=8,
            label="Test (transform, n=150)",
        ),
    ]

    class_legend = ax.legend(
        title="Wheat Classes (15)",
        bbox_to_anchor=(1.02, 1.0),
        loc="upper left",
        fontsize=8.5,
        title_fontsize=9.5,
        frameon=True,
    )
    ax.add_artist(class_legend)
    ax.legend(
        handles=split_handles,
        title="Split",
        bbox_to_anchor=(1.02, 0.22),
        loc="upper left",
        fontsize=8.5,
        title_fontsize=9.5,
        frameon=True,
    )

    pc1_pct = explained_var_ratio[0] * 100.0
    pc2_pct = explained_var_ratio[1] * 100.0
    ax.set_title(
        f"FoMo4Wheat Base CLS Features — 2D PCA (Fit on Train, Transform on Train & Test)\n"
        f"PC1: {pc1_pct:.2f}% | PC2: {pc2_pct:.2f}% | Cumulative (PC1+PC2): {pc1_pct + pc2_pct:.2f}%",
        fontsize=11.5,
    )
    ax.set_xlabel(f"PC1 ({pc1_pct:.2f}% variance)")
    ax.set_ylabel(f"PC2 ({pc2_pct:.2f}% variance)")
    ax.grid(True, linestyle="--", alpha=0.3)

    fig.tight_layout()
    fig.savefig(output_path, dpi=180, bbox_inches="tight")
    plt.close(fig)


def plot_scree_and_norms(
    cls_features: np.ndarray,
    metadata_df: pd.DataFrame,
    pca_full: PCA,
    output_path: Path,
) -> None:
    """Plot cumulative explained variance and L2 norm distribution by split."""
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(12, 4.8))

    cum_var = np.cumsum(pca_full.explained_variance_ratio_) * 100.0
    dims = np.arange(1, len(cum_var) + 1)
    ax1.plot(dims, cum_var, linewidth=1.8, color="#1f77b4")
    for k in (2, 10, 50):
        if k <= len(cum_var):
            ax1.axvline(k, linestyle="--", color="gray", alpha=0.6)
            ax1.text(k + 2, cum_var[k - 1] - 4, f"PC{k}: {cum_var[k - 1]:.1f}%", fontsize=8.5)
    ax1.set_title("PCA Cumulative Explained Variance (Fit on Train)")
    ax1.set_xlabel("Number of Principal Components")
    ax1.set_ylabel("Cumulative Explained Variance (%)")
    ax1.set_ylim(0, 102)
    ax1.grid(True, linestyle="--", alpha=0.3)

    norms = np.linalg.norm(cls_features, axis=1)
    train_mask = (metadata_df["split"] == "train").to_numpy()
    test_mask = (metadata_df["split"] == "test").to_numpy()
    ax2.hist(norms[train_mask], bins=20, alpha=0.65, label="Train (n=300)", color="#1f77b4")
    ax2.hist(norms[test_mask], bins=20, alpha=0.65, label="Test (n=150)", color="#ff7f0e")
    ax2.set_title("CLS Feature L2 Norm Distribution")
    ax2.set_xlabel("L2 Norm")
    ax2.set_ylabel("Sample Count")
    ax2.legend()
    ax2.grid(True, linestyle="--", alpha=0.3)

    fig.tight_layout()
    fig.savefig(output_path, dpi=160)
    plt.close(fig)


def main() -> None:
    features_dir = OUTPUTS_DIR / "features"
    analysis_dir = OUTPUTS_DIR / "analysis"
    analysis_dir.mkdir(parents=True, exist_ok=True)

    cls_features = np.load(features_dir / "cls_features.npy")
    labels = np.load(features_dir / "labels.npy")
    metadata_df = pd.read_csv(features_dir / "metadata.csv")

    if len(metadata_df) != cls_features.shape[0] or len(labels) != cls_features.shape[0]:
        raise ValueError("Sample count mismatch across cls_features.npy, labels.npy, and metadata.csv")
    if not np.array_equal(metadata_df["label"].to_numpy(dtype=np.int64), labels):
        raise ValueError("labels.npy does not match metadata.csv label column")

    train_mask = (metadata_df["split"] == "train").to_numpy()
    test_mask = (metadata_df["split"] == "test").to_numpy()

    x_train = cls_features[train_mask]
    x_test = cls_features[test_mask]

    # Fit PCA strictly on training samples; transform train and test separately
    pca_2d = PCA(n_components=2, random_state=42)
    z_train_2d = pca_2d.fit_transform(x_train)
    z_test_2d = pca_2d.transform(x_test)

    # Full-rank PCA on train (up to min(300, 768) = 300 components) for variance spectrum
    pca_full = PCA(n_components=min(x_train.shape), random_state=42)
    pca_full.fit(x_train)
    cum_var = np.cumsum(pca_full.explained_variance_ratio_)

    coords_2d = np.empty((len(metadata_df), 2), dtype=np.float32)
    coords_2d[train_mask] = z_train_2d
    coords_2d[test_mask] = z_test_2d

    coords_df = metadata_df.copy()
    coords_df["pc1"] = coords_2d[:, 0]
    coords_df["pc2"] = coords_2d[:, 1]
    coords_csv = analysis_dir / "pca_coordinates.csv"
    coords_df.to_csv(coords_csv, index=False)

    pca_plot_path = analysis_dir / "pca_2d_all_classes.png"
    scree_plot_path = analysis_dir / "pca_scree_and_norms.png"
    plot_2d_pca(coords_df, pca_2d.explained_variance_ratio_, pca_plot_path)
    plot_scree_and_norms(cls_features, metadata_df, pca_full, scree_plot_path)

    split_class_ct = (
        pd.crosstab(metadata_df["class_name"], metadata_df["split"])
        .to_dict(orient="index")
    )

    summary = {
        "feature_stats": {
            "all": compute_array_stats(cls_features),
            "train": compute_array_stats(x_train),
            "test": compute_array_stats(x_test),
        },
        "class_balance_by_split": split_class_ct,
        "pca_fit_on_train": {
            "n_train_fit": int(x_train.shape[0]),
            "n_test_transform": int(x_test.shape[0]),
            "pc1_explained_variance_ratio": float(pca_2d.explained_variance_ratio_[0]),
            "pc2_explained_variance_ratio": float(pca_2d.explained_variance_ratio_[1]),
            "pc1_pc2_cumulative_ratio": float(pca_2d.explained_variance_ratio_.sum()),
            "cumulative_variance_at_k": {
                "10": float(cum_var[9]),
                "20": float(cum_var[19]),
                "50": float(cum_var[49]),
                "100": float(cum_var[99]),
            },
        },
        "outputs": {
            "pca_2d_plot": str(pca_plot_path),
            "scree_and_norms_plot": str(scree_plot_path),
            "pca_coordinates_csv": str(coords_csv),
        },
    }

    summary_path = analysis_dir / "analysis_summary.json"
    summary_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
