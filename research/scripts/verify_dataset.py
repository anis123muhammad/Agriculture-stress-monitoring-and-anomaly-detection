"""CLI script to load, inspect, and visualize the Hugging Face wheat dataset."""

import json
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from research.src.config import OUTPUTS_DIR
from research.src.data.wheat_dataset import (
    inspect_wheat_dataset,
    load_wheat_dataset,
    save_sample_visualization,
)


def main() -> None:
    ds = load_wheat_dataset()
    report = inspect_wheat_dataset(ds)
    vis_path = save_sample_visualization(ds, split="train", index=0)

    OUTPUTS_DIR.mkdir(parents=True, exist_ok=True)
    report_path = OUTPUTS_DIR / "dataset_report.json"
    report_path.write_text(
        json.dumps(
            {
                "dataset_id": report.dataset_id,
                "splits": report.splits,
                "total_samples": report.total_samples,
                "features": report.features,
                "label_names": report.label_names,
                "class_distribution": report.class_distribution,
                "sample_visualization": str(vis_path),
            },
            indent=2,
        ),
        encoding="utf-8",
    )

    print(f"Dataset ID      : {report.dataset_id}")
    print(f"Total samples   : {report.total_samples}")
    print(f"Splits          : {report.splits}")
    print(f"Features        : {report.features}")
    print(f"Label names ({len(report.label_names or [])}): {report.label_names}")
    print(f"Class counts    : {json.dumps(report.class_distribution, indent=2)}")
    print(f"Sample image    : {vis_path}")
    print(f"Report JSON     : {report_path}")


if __name__ == "__main__":
    main()
