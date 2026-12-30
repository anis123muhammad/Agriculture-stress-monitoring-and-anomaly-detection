"""Feature extraction experiment using pretrained FoMo4Wheat."""

import json
from pathlib import Path
from typing import Any

import torch

from research.src.config import OUTPUTS_DIR
from research.src.data.wheat_dataset import ensure_rgb, load_wheat_dataset
from research.src.models.fomo4wheat_loader import load_fomo4wheat_base
from research.src.preprocessing.transforms import get_official_eval_transform


def run_single_image_feature_extraction(
    split: str = "train",
    index: int = 0,
    output_dir: Path = OUTPUTS_DIR,
) -> dict[str, Any]:
    """Load one wheat image, preprocess it, and extract CLS and patch token features."""
    model_info = load_fomo4wheat_base()
    model = model_info.model
    device = model_info.device

    ds = load_wheat_dataset()
    target_split = split if split in ds else next(iter(ds.keys()))
    sample = ds[target_split][index]
    pil_image = ensure_rgb(sample["image"])

    transform = get_official_eval_transform()
    image_tensor = transform(pil_image).unsqueeze(0).to(device)

    with torch.inference_mode():
        features = model.forward_features(image_tensor)

    cls_token = features["x_norm_clstoken"]
    patch_tokens = features["x_norm_patchtokens"]

    output_dir.mkdir(parents=True, exist_ok=True)
    result_pt = output_dir / "sample_features.pt"
    torch.save(
        {
            "x_norm_clstoken": cls_token.detach().cpu(),
            "x_norm_patchtokens": patch_tokens.detach().cpu(),
            "split": target_split,
            "index": index,
            "label": sample.get("label"),
        },
        result_pt,
    )

    summary = {
        "split": target_split,
        "index": index,
        "label": sample.get("label"),
        "original_image_size": list(pil_image.size),
        "input_tensor_shape": list(image_tensor.shape),
        "input_tensor_device": str(image_tensor.device),
        "model_device": str(device),
        "cls_token_shape": list(cls_token.shape),
        "cls_token_device": str(cls_token.device),
        "patch_tokens_shape": list(patch_tokens.shape),
        "patch_tokens_device": str(patch_tokens.device),
        "saved_features_path": str(result_pt),
    }

    summary_json = output_dir / "feature_extraction_summary.json"
    summary_json.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    return summary
