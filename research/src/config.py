"""Configuration constants for the FoMo4Wheat research workspace."""

from pathlib import Path

RESEARCH_ROOT = Path(__file__).resolve().parent.parent
PROJECT_ROOT = RESEARCH_ROOT.parent

DATA_DIR = RESEARCH_ROOT / "data"
RAW_DATA_DIR = DATA_DIR / "raw"
PROCESSED_DATA_DIR = DATA_DIR / "processed"
EXTERNAL_DATA_DIR = DATA_DIR / "external"

MODELS_DIR = RESEARCH_ROOT / "models"
PRETRAINED_DIR = MODELS_DIR / "pretrained"
CHECKPOINTS_DIR = MODELS_DIR / "checkpoints"

EXTERNAL_REPOS_DIR = RESEARCH_ROOT / "external"
FOMO4WHEAT_REPO_DIR = EXTERNAL_REPOS_DIR / "FoMo4Wheat"
DINOV2_REPO_DIR = EXTERNAL_REPOS_DIR / "dinov2"

OUTPUTS_DIR = RESEARCH_ROOT / "outputs"

# Hugging Face model & dataset identifiers
FOMO4WHEAT_HF_REPO = "PheniX-Lab/FoMo4Wheat"
FOMO4WHEAT_BASE_FILENAME = "weight/FoMo4Wheat_base.pth"
FOMO4WHEAT_LOCAL_CHECKPOINT = PRETRAINED_DIR / "FoMo4Wheat_base.pth"

WHEAT_DATASET_ID = "InriaXagriscienceFM/bread_wheat_wheat_growth_stage_unlabeled"

# Official classification evaluation preprocessing
EVAL_RESIZE_SHORTER_SIDE = 256
EVAL_CROP_SIZE = 224
IMAGENET_MEAN = (0.485, 0.456, 0.406)
IMAGENET_STD = (0.229, 0.224, 0.225)
