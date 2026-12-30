"""Dataset loader and inspection utilities for the InriaXagriscienceFM wheat dataset."""

from collections import Counter
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from datasets import Dataset, DatasetDict, load_dataset
from PIL import Image

from research.src.config import OUTPUTS_DIR, RAW_DATA_DIR, WHEAT_DATASET_ID


@dataclass
class DatasetReport:
    dataset_id: str
    splits: dict[str, int]
    total_samples: int
    features: dict[str, str]
    label_names: list[str] | None
    class_distribution: dict[str, dict[str, int]]


def ensure_rgb(image: Any) -> Image.Image:
    """Convert a dataset image item to an RGB PIL Image."""
    if not isinstance(image, Image.Image):
        image = Image.fromarray(image)
    if image.mode != "RGB":
        image = image.convert("RGB")
    return image


def load_wheat_dataset(
    dataset_id: str = WHEAT_DATASET_ID,
    cache_dir: Path | None = None,
) -> DatasetDict:
    """Load the wheat dataset from Hugging Face Hub."""
    kwargs = {"cache_dir": str(cache_dir)} if cache_dir is not None else {}
    ds = load_dataset(dataset_id, **kwargs)
    if isinstance(ds, Dataset):
        return DatasetDict({"train": ds})
    return ds


def inspect_wheat_dataset(ds: DatasetDict, dataset_id: str = WHEAT_DATASET_ID) -> DatasetReport:
    """Inspect splits, features, label names, and per-split class distributions."""
    splits: dict[str, int] = {}
    class_distribution: dict[str, dict[str, int]] = {}
    features: dict[str, str] = {}
    label_names: list[str] | None = None

    for split_name, split_ds in ds.items():
        splits[split_name] = len(split_ds)
        if not features:
            features = {k: str(v) for k, v in split_ds.features.items()}
            label_feat = split_ds.features.get("label")
            if hasattr(label_feat, "names") and label_feat.names is not None:
                label_names = list(label_feat.names)

        if "label" in split_ds.column_names:
            counts = Counter(split_ds["label"])
            if label_names:
                class_distribution[split_name] = {
                    label_names[idx]: counts[idx] for idx in sorted(counts)
                }
            else:
                class_distribution[split_name] = {
                    str(k): counts[k] for k in sorted(counts)
                }

    total_samples = sum(splits.values())
    return DatasetReport(
        dataset_id=dataset_id,
        splits=splits,
        total_samples=total_samples,
        features=features,
        label_names=label_names,
        class_distribution=class_distribution,
    )


def save_sample_visualization(
    ds: DatasetDict,
    split: str = "train",
    index: int = 0,
    output_path: Path | None = None,
) -> Path:
    """Save a visualization of a single wheat dataset sample."""
    import matplotlib

    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    target_split = split if split in ds else next(iter(ds.keys()))
    sample = ds[target_split][index]
    img = ensure_rgb(sample["image"])

    label_val = sample.get("label", "N/A")
    label_feat = ds[target_split].features.get("label")
    if hasattr(label_feat, "names") and label_feat.names is not None and isinstance(label_val, int):
        label_str = f"{label_feat.names[label_val]} (id={label_val})"
    else:
        label_str = str(label_val)

    out_file = output_path or (OUTPUTS_DIR / "sample_wheat_image.png")
    out_file.parent.mkdir(parents=True, exist_ok=True)

    fig, ax = plt.subplots(figsize=(6, 6))
    ax.imshow(img)
    ax.set_title(f"Split: {target_split} | Index: {index} | Label: {label_str}\nSize: {img.size}")
    ax.axis("off")
    fig.tight_layout()
    fig.savefig(out_file, dpi=150)
    plt.close(fig)
    return out_file
