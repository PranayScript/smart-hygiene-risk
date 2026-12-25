"""Pass six inspection features in the order documented in the README."""

import argparse, json, sys
from pathlib import Path

DAY = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(DAY.parent / "day-10/final-project"))
from backend.scoring import predict

parser = argparse.ArgumentParser()
for key, kind in zip(
    [
        "cleanliness_score",
        "odor_score",
        "waste_level",
        "complaints",
        "footfall",
        "hours_since_cleaning",
    ],
    [float, float, float, int, int, float],
):
    parser.add_argument(key, type=kind)
args = vars(parser.parse_args())
if not all(
    0 <= v <= lim for v, lim in zip(args.values(), [10, 10, 100, 100, 10000, 168])
):
    parser.error("Values outside the six accepted input ranges")
print(
    json.dumps(
        predict(args, json.loads((DAY / "models/model.json").read_text())), indent=2
    )
)
