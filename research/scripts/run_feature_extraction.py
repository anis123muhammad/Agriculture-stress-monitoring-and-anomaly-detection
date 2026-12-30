"""CLI script to run single-image feature extraction with FoMo4Wheat_base."""

import json
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from research.src.feature_extraction.extract import run_single_image_feature_extraction


def main() -> None:
    summary = run_single_image_feature_extraction(split="train", index=0)
    print("Feature extraction completed:")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
