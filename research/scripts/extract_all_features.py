"""Extract FoMo4Wheat Base features from all 450 verified wheat images on CPU."""

import argparse
import json
import shutil
import sys
import time
from collections import Counter
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
import torch
from tqdm import tqdm

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from research.src.config import OUTPUTS_DIR, WHEAT_DATASET_ID
from research.src.data.wheat_dataset import ensure_rgb, load_wheat_dataset
from research.src.models.fomo4wheat_loader import load_fomo4wheat_base
from research.src.preprocessing.transforms import get_official_eval_transform

MIN_FREE_BYTES_FOR_PATCHES = 1 * 1024 * 1024 * 1024  # 1 GiB safety threshold


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Extract FoMo4Wheat Base CLS and patch features for all wheat samples."
    )
    parser.add_argument(
        "--batch-size",
        type=int,
        default=16,
        help="Batch size for CPU inference (default: 16).",
    )
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=OUTPUTS_DIR / "features",
        help="Directory to write extracted feature arrays and metadata.",
    )
    parser.add_argument(
        "--skip-patch-tokens",
        action="store_true",
        help="Skip saving patch_features.npy.",
    )
    return parser.parse_args()


def validate_outputs(
    cls_features: np.ndarray,
    patch_features: np.ndarray | None,
    labels: np.ndarray,
    metadata_df: pd.DataFrame,
    label_names: list[str],
) -> dict[str, Any]:
    """Validate sample counts, split/class distributions, metadata alignment, and finiteness."""
    expected_total = 450
    if len(metadata_df) != expected_total:
        raise ValueError(f"Expected {expected_total} metadata rows, got {len(metadata_df)}")
    if cls_features.shape != (expected_total, 768):
        raise ValueError(f"Unexpected cls_features shape: {cls_features.shape}")
    if labels.shape != (expected_total,):
        raise ValueError(f"Unexpected labels shape: {labels.shape}")
    if not np.isfinite(cls_features).all():
        raise ValueError("cls_features contains NaN or Inf values")

    if patch_features is not None:
        if patch_features.shape != (expected_total, 256, 768):
            raise ValueError(f"Unexpected patch_features shape: {patch_features.shape}")
        if not np.isfinite(patch_features).all():
            raise ValueError("patch_features contains NaN or Inf values")

    if metadata_df["sample_id"].tolist() != list(range(expected_total)):
        raise ValueError("sample_id order does not match 0..449")
    if not np.array_equal(metadata_df["label"].to_numpy(dtype=np.int64), labels):
        raise ValueError("metadata.csv labels do not match labels.npy")

    for row in metadata_df.itertuples(index=False):
        if label_names[row.label] != row.class_name:
            raise ValueError(
                f"Class name mismatch at sample_id={row.sample_id}: "
                f"{row.class_name} != {label_names[row.label]}"
            )

    split_counts = dict(Counter(metadata_df["split"].tolist()))
    if split_counts != {"train": 300, "test": 150}:
        raise ValueError(f"Unexpected split counts: {split_counts}")

    class_counts = dict(sorted(Counter(metadata_df["class_name"].tolist()).items()))
    if len(class_counts) != 15 or any(cnt != 30 for cnt in class_counts.values()):
        raise ValueError(f"Unexpected class counts: {class_counts}")

    return {
        "total_samples": expected_total,
        "split_counts": split_counts,
        "class_counts": class_counts,
        "cls_finite": True,
        "patch_finite": True if patch_features is not None else None,
        "metadata_aligned": True,
    }


def main() -> None:
    args = parse_args()
    if args.batch_size <= 0:
        raise ValueError(f"--batch-size must be positive, got {args.batch_size}")

    output_dir: Path = args.output_dir
    output_dir.mkdir(parents=True, exist_ok=True)

    free_bytes = shutil.disk_usage(output_dir).free
    save_patches = (not args.skip_patch_tokens) and (free_bytes >= MIN_FREE_BYTES_FOR_PATCHES)

    t_start = time.perf_counter()

    device = torch.device("cpu")
    model_info = load_fomo4wheat_base(device=device)
    model = model_info.model
    model.eval()

    ds_dict = load_wheat_dataset(dataset_id=WHEAT_DATASET_ID)
    dataset = ds_dict["train"]
    total_samples = len(dataset)
    label_names: list[str] = list(dataset.features["label"].names)

    transform = get_official_eval_transform()

    cls_batches: list[np.ndarray] = []
    patch_batches: list[np.ndarray] = []
    all_labels: list[int] = []
    metadata_rows: list[dict[str, Any]] = []

    t_infer_start = time.perf_counter()
    with torch.inference_mode():
        for start in tqdm(
            range(0, total_samples, args.batch_size),
            desc="Extracting FoMo4Wheat features",
            unit="batch",
        ):
            end = min(start + args.batch_size, total_samples)
            tensors: list[torch.Tensor] = []

            for idx in range(start, end):
                try:
                    sample = dataset[idx]
                    img = ensure_rgb(sample["image"])
                    tensors.append(transform(img))

                    label_id = int(sample["label"])
                    class_name = label_names[label_id]
                    split_name = str(sample["split"])

                    all_labels.append(label_id)
                    metadata_rows.append(
                        {
                            "sample_id": idx,
                            "label": label_id,
                            "class_name": class_name,
                            "split": split_name,
                        }
                    )
                except Exception as exc:
                    raise RuntimeError(f"Failed preprocessing sample_id={idx}: {exc}") from exc

            batch_tensor = torch.stack(tensors, dim=0).to(device)
            outputs = model.forward_features(batch_tensor)

            cls_np = outputs["x_norm_clstoken"].detach().cpu().numpy().astype(np.float32)
            cls_batches.append(cls_np)

            if save_patches:
                patch_np = outputs["x_norm_patchtokens"].detach().cpu().numpy().astype(np.float32)
                patch_batches.append(patch_np)

    infer_seconds = time.perf_counter() - t_infer_start

    cls_features = np.concatenate(cls_batches, axis=0)
    patch_features = np.concatenate(patch_batches, axis=0) if save_patches else None
    labels = np.asarray(all_labels, dtype=np.int64)
    metadata_df = pd.DataFrame(metadata_rows)

    validation = validate_outputs(
        cls_features=cls_features,
        patch_features=patch_features,
        labels=labels,
        metadata_df=metadata_df,
        label_names=label_names,
    )

    cls_path = output_dir / "cls_features.npy"
    labels_path = output_dir / "labels.npy"
    metadata_path = output_dir / "metadata.csv"
    patch_path = output_dir / "patch_features.npy"
    summary_path = output_dir / "extraction_summary.json"

    np.save(cls_path, cls_features)
    np.save(labels_path, labels)
    metadata_df.to_csv(metadata_path, index=False)
    if patch_features is not None:
        np.save(patch_path, patch_features)

    total_seconds = time.perf_counter() - t_start

    saved_files: dict[str, dict[str, Any]] = {}
    for p in (cls_path, labels_path, metadata_path, patch_path):
        if p.exists():
            size_bytes = p.stat().st_size
            saved_files[p.name] = {
                "path": str(p),
                "size_bytes": size_bytes,
                "size_mb": round(size_bytes / (1024 * 1024), 3),
            }

    summary = {
        "dataset_id": WHEAT_DATASET_ID,
        "checkpoint_path": str(model_info.checkpoint_path),
        "device": str(device),
        "eval_mode": model_info.is_eval,
        "batch_size": args.batch_size,
        "processed_samples": total_samples,
        "shapes": {
            "cls_features": list(cls_features.shape),
            "labels": list(labels.shape),
            "patch_features": list(patch_features.shape) if patch_features is not None else None,
        },
        "dtypes": {
            "cls_features": str(cls_features.dtype),
            "labels": str(labels.dtype),
            "patch_features": str(patch_features.dtype) if patch_features is not None else None,
        },
        "timing_seconds": {
            "inference": round(infer_seconds, 2),
            "total": round(total_seconds, 2),
        },
        "validation": validation,
        "saved_files": saved_files,
        "summary_path": str(summary_path),
    }

    summary_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
