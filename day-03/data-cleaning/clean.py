"""Keep raw values separate and fit imputation only on the training period."""

import json, sys
from pathlib import Path

DAY = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(DAY.parent / "day-10/final-project"))
from ml.data import load, split, FEATURES

df, report = load(DAY / "dataset/raw.csv")
train, _, _ = split(df)
df[FEATURES] = df[FEATURES].fillna(train[FEATURES].median())
df.to_csv(DAY / "dataset/clean.csv", index=False)
(DAY / "data-cleaning/quality.json").write_text(json.dumps(report, indent=2))
print(report)
