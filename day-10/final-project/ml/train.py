"""Run with python -m ml.train from the final project directory."""

import json
import sqlite3
import numpy as np
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.preprocessing import StandardScaler, FunctionTransformer
from sklearn.pipeline import make_pipeline
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
    roc_auc_score,
    brier_score_loss,
)
from backend.scoring import predict
from .data import ROOT, FEATURES, TARGET, load, split, explore


def engineer(x):
    x = x.copy()
    x[:, FEATURES.index("complaints")] = np.log1p(x[:, FEATURES.index("complaints")])
    return x


def metrics(y, probs):
    pred = probs >= 0.5
    return dict(
        accuracy=accuracy_score(y, pred),
        precision=precision_score(y, pred, zero_division=0),
        recall=recall_score(y, pred, zero_division=0),
        f1=f1_score(y, pred, zero_division=0),
        roc_auc=roc_auc_score(y, probs),
        brier=brier_score_loss(y, probs),
        confusion_matrix=confusion_matrix(y, pred, labels=[0, 1]).tolist(),
    )


def train():
    records, quality = load()
    training, validation, test = split(records)
    eda = training.copy()
    eda[FEATURES] = training[FEATURES].fillna(training[FEATURES].median())
    findings = explore(eda, ROOT / "ml/figures")
    candidates = {
        "Logistic regression": LogisticRegression(max_iter=1000),
        "Decision tree": DecisionTreeClassifier(
            max_depth=5, min_samples_leaf=35, random_state=41
        ),
    }
    report = {
        "quality": quality,
        "findings": findings,
        "validation": {},
        "test": {},
        "partitions": {},
    }
    for label, part in [
        ("training", training),
        ("validation", validation),
        ("test", test),
    ]:
        report["partitions"][label] = {
            "rows": len(part),
            "start": str(part.inspection_date.min().date()),
            "end": str(part.inspection_date.max().date()),
            "failures": int(part[TARGET].sum()),
        }
    models = {}
    for name, algorithm in candidates.items():
        pipeline = make_pipeline(
            SimpleImputer(strategy="median"),
            FunctionTransformer(engineer),
            StandardScaler(),
            algorithm,
        )
        pipeline.fit(training[FEATURES], training[TARGET])
        models[name] = pipeline
        report["validation"][name] = metrics(
            validation[TARGET], pipeline.predict_proba(validation[FEATURES])[:, 1]
        )
    # Choose on validation Brier loss before touching the final holdout.
    selected = min(models, key=lambda name: report["validation"][name]["brier"])
    if selected != "Logistic regression":
        raise RuntimeError(
            "The tree won on the new dataset. Review the export format before deploying it."
        )
    report["selected"] = selected
    model = models[selected]
    scaler, estimator = model[-2], model[-1]
    artifact = {
        "intercept": float(estimator.intercept_[0]),
        "terms": [
            {"field": key, "mean": mean, "scale": scale, "weight": weight}
            for key, mean, scale, weight in zip(
                FEATURES, scaler.mean_, scaler.scale_, estimator.coef_[0]
            )
        ],
    }
    output = test[["facility_id", "inspection_date", TARGET]].copy()
    for name, pipeline in models.items():
        probs = pipeline.predict_proba(test[FEATURES])[:, 1]
        report["test"][name] = metrics(test[TARGET], probs)
        output[name] = probs
    output["predicted_failure"] = (output[selected] >= 0.5).astype(int)
    output.to_csv(ROOT / "ml/predictions.csv", index=False)
    # Confirm that the lightweight web scorer reproduces sklearn on every test row.
    expected = output[selected].to_numpy()
    actual = [
        predict(row, artifact)["probability"]
        for row in test[FEATURES].to_dict("records")
    ]
    np.testing.assert_allclose(actual, expected, rtol=1e-10, atol=1e-12)
    for filename, obj in [("model", artifact), ("metrics", report)]:
        (ROOT / f"ml/{filename}.json").write_text(
            json.dumps(obj, indent=2, allow_nan=False) + "\n"
        )
    snapshot = records[
        records.inspection_date >= validation.inspection_date.min()
    ].copy()
    snapshot["inspection_date"] = snapshot.inspection_date.dt.strftime("%Y-%m-%d")
    with sqlite3.connect(ROOT / "database/demo.sqlite3") as db:
        db.executescript((ROOT / "database/schema.sql").read_text())
        sites = snapshot[["facility_id", "name", "location", "type"]].drop_duplicates()
        sites.to_sql("facilities", db, if_exists="append", index=False)
        snapshot[["facility_id", "inspection_date", *FEATURES]].to_sql(
            "inspections", db, if_exists="append", index=False
        )
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    train()
