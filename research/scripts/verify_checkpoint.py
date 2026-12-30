"""CLI script to download (if missing) and verify the FoMo4Wheat_base checkpoint."""

import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from research.src.models.fomo4wheat_loader import load_fomo4wheat_base


def main() -> None:
    info = load_fomo4wheat_base()
    print("FoMo4Wheat_base loaded successfully")
    print(f"  Checkpoint path    : {info.checkpoint_path}")
    print(f"  Device             : {info.device}")
    print(f"  Eval mode          : {info.is_eval}")
    print(f"  Inferred img_size  : {info.img_size}")
    print(f"  Total parameters   : {info.total_params:,}")
    print(f"  Trainable params   : {info.trainable_params:,}")
    print(f"  Missing keys       : {len(info.missing_keys)}")
    print(f"  Unexpected keys    : {len(info.unexpected_keys)}")


if __name__ == "__main__":
    main()
