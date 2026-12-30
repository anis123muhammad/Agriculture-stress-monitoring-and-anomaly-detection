"""Safe checkpoint downloading and model loading for FoMo4Wheat."""

import shutil
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import torch
from huggingface_hub import hf_hub_download

from research.src.config import (
    DINOV2_REPO_DIR,
    FOMO4WHEAT_BASE_FILENAME,
    FOMO4WHEAT_HF_REPO,
    FOMO4WHEAT_LOCAL_CHECKPOINT,
    FOMO4WHEAT_REPO_DIR,
    PRETRAINED_DIR,
)


@dataclass
class LoadedModelInfo:
    model: torch.nn.Module
    device: torch.device
    checkpoint_path: Path
    total_params: int
    trainable_params: int
    is_eval: bool
    img_size: int
    missing_keys: list[str]
    unexpected_keys: list[str]


def _ensure_external_repos_on_path() -> None:
    for repo_dir in (FOMO4WHEAT_REPO_DIR, DINOV2_REPO_DIR):
        repo_str = str(repo_dir)
        if repo_str not in sys.path:
            sys.path.insert(0, repo_str)


def ensure_fomo4wheat_checkpoint(
    checkpoint_path: Path = FOMO4WHEAT_LOCAL_CHECKPOINT,
    repo_id: str = FOMO4WHEAT_HF_REPO,
    filename: str = FOMO4WHEAT_BASE_FILENAME,
) -> Path:
    """Download the official FoMo4Wheat_base.pth checkpoint only if missing locally."""
    if checkpoint_path.exists() and checkpoint_path.stat().st_size > 0:
        return checkpoint_path

    checkpoint_path.parent.mkdir(parents=True, exist_ok=True)
    downloaded_path = Path(
        hf_hub_download(
            repo_id=repo_id,
            filename=filename,
            local_dir=str(PRETRAINED_DIR),
        )
    )
    if downloaded_path.resolve() != checkpoint_path.resolve():
        shutil.move(str(downloaded_path), str(checkpoint_path))
        weight_subdir = PRETRAINED_DIR / "weight"
        if weight_subdir.exists() and not any(weight_subdir.iterdir()):
            weight_subdir.rmdir()
    return checkpoint_path


def _extract_state_dict(raw_ckpt: Any) -> dict[str, torch.Tensor]:
    if isinstance(raw_ckpt, torch.nn.Module):
        raw_ckpt = raw_ckpt.state_dict()
    if not isinstance(raw_ckpt, dict):
        raise ValueError(f"Expected checkpoint dict, got {type(raw_ckpt).__name__}")

    if "teacher" in raw_ckpt and isinstance(raw_ckpt["teacher"], dict):
        state_dict = raw_ckpt["teacher"]
    elif "model" in raw_ckpt and isinstance(raw_ckpt["model"], dict):
        state_dict = raw_ckpt["model"]
    else:
        state_dict = raw_ckpt

    cleaned: dict[str, torch.Tensor] = {}
    for key, value in state_dict.items():
        new_key = key
        for prefix in ("module.", "backbone."):
            if new_key.startswith(prefix):
                new_key = new_key[len(prefix) :]
        if new_key.startswith("dino_head.") or new_key.startswith("ibot_head."):
            continue
        cleaned[new_key] = value
    return cleaned


def load_fomo4wheat_base(
    checkpoint_path: Path = FOMO4WHEAT_LOCAL_CHECKPOINT,
    device: torch.device | None = None,
) -> LoadedModelInfo:
    """Safely load FoMo4Wheat ViT-B/14 pretrained weights in evaluation mode."""
    _ensure_external_repos_on_path()
    import torch.nn as nn
    from FoMo4Wheat.models import vision_transformer as vits
    from dinov2.layers.attention import MemEffAttention
    from dinov2.layers.block import NestedTensorBlock
    from dinov2.layers.layer_scale import LayerScale
    from dinov2.layers.patch_embed import PatchEmbed
    from dinov2.layers.swiglu_ffn import SwiGLUFFNFused
    from dinov2.models import vision_transformer as dinov2_vits

    ckpt_path = ensure_fomo4wheat_checkpoint(checkpoint_path=checkpoint_path)

    # Safe deserialization only (weights_only=True with explicit allowlisted classes)
    safe_classes = [
        dinov2_vits.DinoVisionTransformer,
        dinov2_vits.BlockChunk,
        NestedTensorBlock,
        PatchEmbed,
        MemEffAttention,
        SwiGLUFFNFused,
        LayerScale,
        nn.Identity,
        nn.LayerNorm,
        nn.Conv2d,
        nn.ModuleList,
        nn.Dropout,
        nn.Linear,
    ]
    with torch.serialization.safe_globals(safe_classes):
        raw_ckpt = torch.load(ckpt_path, map_location="cpu", weights_only=True)
    state_dict = _extract_state_dict(raw_ckpt)

    patch_size = 14
    pos_embed = state_dict.get("pos_embed")
    if pos_embed is not None and pos_embed.ndim == 3:
        num_patches = pos_embed.shape[1] - 1
        grid_size = int(round(num_patches**0.5))
        img_size = grid_size * patch_size
    else:
        img_size = 518

    num_register_tokens = (
        int(state_dict["register_tokens"].shape[1])
        if "register_tokens" in state_dict
        else 0
    )
    init_values = 1.0 if any(k.endswith(".ls1.gamma") for k in state_dict) else None
    ffn_layer = "swiglufused" if any(".mlp.w12." in k for k in state_dict) else "mlp"
    if any(k.startswith("blocks.0.0.") for k in state_dict):
        block_chunks = max(int(k.split(".")[1]) for k in state_dict if k.startswith("blocks.")) + 1
    else:
        block_chunks = 0

    model = vits.vit_base(
        img_size=img_size,
        patch_size=patch_size,
        init_values=init_values,
        ffn_layer=ffn_layer,
        num_register_tokens=num_register_tokens,
        block_chunks=block_chunks,
    )
    incompatible = model.load_state_dict(state_dict, strict=True)

    target_device = device or torch.device("cuda" if torch.cuda.is_available() else "cpu")
    model = model.to(target_device)
    model.eval()

    total_params = sum(p.numel() for p in model.parameters())
    trainable_params = sum(p.numel() for p in model.parameters() if p.requires_grad)

    return LoadedModelInfo(
        model=model,
        device=target_device,
        checkpoint_path=ckpt_path,
        total_params=total_params,
        trainable_params=trainable_params,
        is_eval=not model.training,
        img_size=img_size,
        missing_keys=list(incompatible.missing_keys),
        unexpected_keys=list(incompatible.unexpected_keys),
    )
