"""Official image preprocessing transforms for FoMo4Wheat evaluation."""

import sys
from pathlib import Path
from torchvision import transforms

from research.src.config import (
    EVAL_CROP_SIZE,
    EVAL_RESIZE_SHORTER_SIDE,
    FOMO4WHEAT_REPO_DIR,
    IMAGENET_MEAN,
    IMAGENET_STD,
)


def _ensure_fomo4wheat_on_path() -> None:
    repo_str = str(FOMO4WHEAT_REPO_DIR)
    if repo_str not in sys.path:
        sys.path.insert(0, repo_str)


def get_official_eval_transform() -> transforms.Compose:
    """Return the official FoMo4Wheat classification evaluation transform.

    Uses `FoMo4Wheat.data.transforms.make_classification_eval_transform` with:
    - Resize shortest side to 256 (bicubic interpolation)
    - Center crop 224 x 224
    - Convert to tensor
    - Normalize with ImageNet mean=(0.485, 0.456, 0.406), std=(0.229, 0.224, 0.225)
    """
    _ensure_fomo4wheat_on_path()
    from FoMo4Wheat.data.transforms import make_classification_eval_transform

    return make_classification_eval_transform(
        resize_size=EVAL_RESIZE_SHORTER_SIDE,
        interpolation=transforms.InterpolationMode.BICUBIC,
        crop_size=EVAL_CROP_SIZE,
        mean=IMAGENET_MEAN,
        std=IMAGENET_STD,
    )
