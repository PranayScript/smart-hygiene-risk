"""Validate and partition the original data, keeping missing values for training."""

import sys
from pathlib import Path

DAY = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(DAY.parent / "day-10/final-project"))
from ml.data import load, split

df, quality = load()
for name, part in zip(["train", "validation", "test"], split(df)):
    part.to_csv(DAY / f"dataset/{name}.csv", index=False)
    print(name, len(part))
