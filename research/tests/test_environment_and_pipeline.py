"""Verification tests for the local FoMo4Wheat research environment."""

import sys
from pathlib import Path

import pytest
from PIL import Image

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from research.src.config import DINOV2_REPO_DIR, FOMO4WHEAT_REPO_DIR
from research.src.preprocessing.transforms import get_official_eval_transform


def test_pytorch_and_torchvision_imports() -> None:
    import torch
    import torchvision

    assert torch.__version__
    assert torchvision.__version__


def test_core_ml_dependencies_import() -> None:
    import datasets
    import huggingface_hub
    import matplotlib
    import numpy
    import pandas
    import sklearn
    import timm
    import tqdm

    assert all(
        mod is not None
        for mod in (datasets, huggingface_hub, matplotlib, numpy, pandas, sklearn, timm, tqdm)
    )


def test_fomo4wheat_and_dinov2_imports() -> None:
    for repo in (FOMO4WHEAT_REPO_DIR, DINOV2_REPO_DIR):
        assert repo.exists(), f"Missing repository: {repo}"
        if str(repo) not in sys.path:
            sys.path.insert(0, str(repo))

    import dinov2.layers  # noqa: F401
    from FoMo4Wheat.data.transforms import make_classification_eval_transform  # noqa: F401
    from FoMo4Wheat.models import vision_transformer as vits  # noqa: F401

    assert hasattr(vits, "vit_base")


def test_official_eval_preprocessing() -> None:
    import torch

    transform = get_official_eval_transform()
    dummy = Image.new("RGB", (400, 300), color=(120, 150, 80))
    tensor = transform(dummy)
    assert isinstance(tensor, torch.Tensor)
    assert tuple(tensor.shape) == (3, 224, 224)
    assert tensor.dtype == torch.float32
