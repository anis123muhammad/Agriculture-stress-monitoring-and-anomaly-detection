# FoMo4Wheat Research Workspace

Local AI/ML research environment for wheat vision feature extraction and downstream agriculture stress monitoring experiments, isolated from `backend/` and `frontend/`.

## Environment Setup

- **Python**: 3.11.15 (`.venv`, created via `uv` because the system Python 3.14.6 lacks wheels for some ML dependencies and Python 3.12 download stalled)
- **PyTorch**: `2.16.0+cpu` (`torchvision 0.29.2+cpu`) — CPU-only build (no NVIDIA GPU / CUDA detected; system has Intel(R) UHD Graphics)
- **IDE**: Configured in `.vscode/settings.json` to use `.venv/Scripts/python.exe`

### Activate Environment (PowerShell)

```powershell
.\.venv\Scripts\Activate.ps1
```

To reproduce the environment from `research/requirements.txt`:

```powershell
uv venv --python 3.11 .venv --seed
uv pip install --python .\.venv\Scripts\python.exe --index-url https://download.pytorch.org/whl/cpu torch torchvision
uv pip install --python .\.venv\Scripts\python.exe -r research/requirements.txt
```

## External Repositories

Cloned into `research/external/` (excluded from Git via `.gitignore`):

- `research/external/FoMo4Wheat` (`https://github.com/PheniX-Lab/FoMo4Wheat`)
- `research/external/dinov2` (`https://github.com/facebookresearch/dinov2`)

## Scripts & Usage

Run all scripts from the repository root using `.venv`:

1. **Verify safe checkpoint loading** (`PheniX-Lab/FoMo4Wheat`, `weight/FoMo4Wheat_base.pth`):
   ```powershell
   .\.venv\Scripts\python.exe research/scripts/verify_checkpoint.py
   ```
   Downloads `FoMo4Wheat_base.pth` to `research/models/pretrained/` only if missing, loads it with `torch.load(..., weights_only=True)` and explicit `torch.serialization.safe_globals(...)`, moves it to CUDA if available (otherwise CPU), and sets `.eval()`.

2. **Verify dataset loading & inspection** (`InriaXagriscienceFM/bread_wheat_wheat_growth_stage_unlabeled`):
   ```powershell
   $env:HF_HUB_DISABLE_XET="1"
   .\.venv\Scripts\python.exe research/scripts/verify_dataset.py
   ```
   Saves a sample visualization (`research/outputs/sample_wheat_image.png`) and dataset report (`research/outputs/dataset_report.json`).

3. **Run single-image feature extraction**:
   ```powershell
   .\.venv\Scripts\python.exe research/scripts/run_feature_extraction.py
   ```
   Applies the official `FoMo4Wheat` evaluation transform (`Resize(256, BICUBIC)` -> `CenterCrop(224)` -> `ToTensor()` -> ImageNet normalization), extracts `x_norm_clstoken` and `x_norm_patchtokens` under `torch.inference_mode()`, and saves outputs to `research/outputs/`.

4. **Run unit tests**:
   ```powershell
   .\.venv\Scripts\python.exe -m pytest research/tests/test_environment_and_pipeline.py -v
   ```

> **Note**: Feature extraction produces self-supervised visual representations (`CLS` and `patch` tokens), not crop stress or disease classifications. A properly trained and evaluated downstream classifier is required before making any agronomic predictions.
