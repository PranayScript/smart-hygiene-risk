from pathlib import Path
import csv, json, math
from sklearn.metrics import accuracy_score, confusion_matrix

day = Path(__file__).resolve().parents[1]
with (day / "predictions/predictions.csv").open() as file:
    rows = list(csv.DictReader(file))
scores = json.loads((day / "evaluation/metrics.json").read_text())
truth = [int(row["audit_failed"]) for row in rows]
for name, metrics in scores["test"].items():
    prediction = [int(float(row[name]) >= 0.5) for row in rows]
    assert math.isclose(accuracy_score(truth, prediction), metrics["accuracy"])
    assert confusion_matrix(truth, prediction).tolist() == metrics["confusion_matrix"]
    print(name, "verified")
