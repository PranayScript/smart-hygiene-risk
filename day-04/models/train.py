"""Rebuild the model shared by the assignment and web application."""

import sys, shutil
from pathlib import Path

DAY = Path(__file__).resolve().parents[1]
PROJECT = DAY.parent / "day-10/final-project"
sys.path.insert(0, str(PROJECT))
from ml.train import train

train()
for filename, folder in [
    ("model.json", "models"),
    ("metrics.json", "evaluation"),
    ("predictions.csv", "predictions"),
]:
    shutil.copyfile(PROJECT / "ml" / filename, DAY / folder / filename)
