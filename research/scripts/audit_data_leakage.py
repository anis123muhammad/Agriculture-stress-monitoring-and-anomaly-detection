"""Audit train/test data leakage on the 450-image wheat dataset."""

import hashlib
import json
import sys
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from PIL import Image

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from research.src.config import OUTPUTS_DIR
from research.src.data.wheat_dataset import ensure_rgb, load_wheat_dataset


def compute_dhash(img: Image.Image, hash_size: int = 8) -> int:
    """Compute a 64-bit difference hash (dHash) on a grayscale image."""
    resized = img.convert("L").resize((hash_size + 1, hash_size), Image.Resampling.BILINEAR)
    pixels = np.asarray(resized, dtype=np.int16)
    diff = pixels[:, 1:] > pixels[:, :-1]
    bits = diff.flatten()
    val = 0
    for b in bits:
        val = (val << 1) | int(b)
    return val


def hamming_distance(a: int, b: int) -> int:
    return (a ^ b).bit_count()


def main() -> None:
    analysis_dir = OUTPUTS_DIR / "analysis"
    analysis_dir.mkdir(parents=True, exist_ok=True)

    ds = load_wheat_dataset()["train"]
    cls_features = np.load(OUTPUTS_DIR / "features" / "cls_features.npy")
    metadata_df = pd.read_csv(OUTPUTS_DIR / "features" / "metadata.csv")

    if len(ds) != 450 or cls_features.shape != (450, 768) or len(metadata_df) != 450:
        raise ValueError("Unexpected dataset or feature dimensions")

    records: list[dict[str, Any]] = []
    dhashes: list[int] = []
    thumb_vecs: list[np.ndarray] = []

    exif_nonempty_count = 0
    filenames_present = 0

    for idx in range(len(ds)):
        item = ds[idx]
        pil_img = item["image"]
        rgb_img = ensure_rgb(pil_img)

        # Check filename / EXIF metadata if any
        fname = getattr(pil_img, "filename", None)
        if fname:
            filenames_present += 1
        exif = pil_img.getexif()
        if exif and len(exif) > 0:
            exif_nonempty_count += 1

        # Exact hash of decoded RGB bytes + image dimensions
        raw_bytes = rgb_img.tobytes()
        sha256_rgb = hashlib.sha256(raw_bytes).hexdigest()

        dhash = compute_dhash(rgb_img, hash_size=8)
        dhashes.append(dhash)

        thumb = np.asarray(
            rgb_img.convert("L").resize((32, 32), Image.Resampling.BILINEAR),
            dtype=np.float32,
        ).flatten()
        norm = np.linalg.norm(thumb)
        if norm > 0:
            thumb /= norm
        thumb_vecs.append(thumb)

        records.append(
            {
                "sample_id": idx,
                "split": str(item["split"]),
                "label": int(item["label"]),
                "class_name": str(metadata_df.loc[idx, "class_name"]),
                "width": rgb_img.width,
                "height": rgb_img.height,
                "mode": pil_img.mode,
                "sha256_rgb": sha256_rgb,
                "dhash_hex": f"{dhash:016x}",
            }
        )

    df = pd.DataFrame(records)
    size_counts = dict(Counter(zip(df["width"], df["height"])))
    size_by_split = {
        split: dict(Counter(zip(sub["width"], sub["height"])))
        for split, sub in df.groupby("split")
    }

    # 1. Exact duplicate check (decoded RGB SHA-256)
    hash_groups = defaultdict(list)
    for row in df.itertuples(index=False):
        hash_groups[(row.sha256_rgb, row.width, row.height)].append(row.sample_id)

    exact_dup_all = [ids for ids in hash_groups.values() if len(ids) > 1]
    exact_dup_cross_split = []
    for ids in exact_dup_all:
        splits_in_group = set(df.loc[ids, "split"].tolist())
        if len(splits_in_group) > 1:
            exact_dup_cross_split.append(ids)

    # 2. Near-duplicate check across train vs test
    train_idx = df.index[df["split"] == "train"].to_numpy()
    test_idx = df.index[df["split"] == "test"].to_numpy()

    # CLS embedding cosine similarity (train x test)
    cls_norms = cls_features / np.linalg.norm(cls_features, axis=1, keepdims=True)
    cls_train = cls_norms[train_idx]
    cls_test = cls_norms[test_idx]
    cls_sim_matrix = cls_test @ cls_train.T  # (150, 300)

    # Thumbnail cosine similarity (train x test)
    thumb_mat = np.vstack(thumb_vecs)
    thumb_sim_matrix = thumb_mat[test_idx] @ thumb_mat[train_idx].T  # (150, 300)

    # dHash Hamming distance (train x test)
    dhash_close_pairs: list[dict[str, Any]] = []
    cls_high_sim_pairs: list[dict[str, Any]] = []

    for ti_pos, te_id in enumerate(test_idx):
        # Check dHash <= 6 (strict visual near-duplicate threshold out of 64 bits)
        for tr_pos, tr_id in enumerate(train_idx):
            hd = hamming_distance(dhashes[te_id], dhashes[tr_id])
            if hd <= 6:
                dhash_close_pairs.append(
                    {
                        "test_id": int(te_id),
                        "train_id": int(tr_id),
                        "test_class": str(df.loc[te_id, "class_name"]),
                        "train_class": str(df.loc[tr_id, "class_name"]),
                        "dhash_hamming": int(hd),
                        "thumb_cosine": float(thumb_sim_matrix[ti_pos, tr_pos]),
                        "cls_cosine": float(cls_sim_matrix[ti_pos, tr_pos]),
                    }
                )

        # Check top CLS cosine similarity for each test sample
        best_tr_pos = int(np.argmax(cls_sim_matrix[ti_pos]))
        best_tr_id = int(train_idx[best_tr_pos])
        best_cls_sim = float(cls_sim_matrix[ti_pos, best_tr_pos])
        if best_cls_sim >= 0.90:
            cls_high_sim_pairs.append(
                {
                    "test_id": int(te_id),
                    "train_id": best_tr_id,
                    "test_class": str(df.loc[te_id, "class_name"]),
                    "train_class": str(df.loc[best_tr_id, "class_name"]),
                    "cls_cosine": best_cls_sim,
                    "dhash_hamming": int(hamming_distance(dhashes[te_id], dhashes[best_tr_id])),
                    "thumb_cosine": float(thumb_sim_matrix[ti_pos, best_tr_pos]),
                }
            )

    cls_high_sim_pairs.sort(key=lambda x: x["cls_cosine"], reverse=True)
    dhash_close_pairs.sort(key=lambda x: x["dhash_hamming"])

    max_cls_sim = float(cls_sim_matrix.max())
    mean_top1_cls_sim = float(cls_sim_matrix.max(axis=1).mean())
    min_dhash_hd = int(
        min(
            hamming_distance(dhashes[te_id], dhashes[tr_id])
            for te_id in test_idx
            for tr_id in train_idx
        )
    )

    summary = {
        "total_samples": len(df),
        "splits": {"train": int(len(train_idx)), "test": int(len(test_idx))},
        "image_sizes_all": {f"{w}x{h}": int(c) for (w, h), c in size_counts.items()},
        "image_sizes_by_split": {
            s: {f"{w}x{h}": int(c) for (w, h), c in d.items()} for s, d in size_by_split.items()
        },
        "metadata_inspection": {
            "filenames_present": filenames_present,
            "exif_nonempty_count": exif_nonempty_count,
        },
        "exact_duplicates": {
            "within_or_across_count": len(exact_dup_all),
            "cross_train_test_count": len(exact_dup_cross_split),
            "cross_train_test_groups": exact_dup_cross_split,
        },
        "near_duplicates_train_test": {
            "min_dhash_hamming_distance": min_dhash_hd,
            "dhash_hamming_le_6_count": len(dhash_close_pairs),
            "dhash_hamming_le_6_pairs": dhash_close_pairs,
            "max_cls_cosine_similarity": max_cls_sim,
            "mean_test_top1_cls_cosine": mean_top1_cls_sim,
            "cls_cosine_ge_0_90_count": len(cls_high_sim_pairs),
            "top_10_cls_sim_pairs": cls_high_sim_pairs[:10],
        },
    }

    out_json = analysis_dir / "data_leakage_audit.json"
    out_json.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
