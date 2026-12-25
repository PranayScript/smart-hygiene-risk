"""Recreate the fictional inspections. No government or patient data is used."""

from pathlib import Path
import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
TYPES = [
    "Transit Hub",
    "Health Centre",
    "Public Library",
    "Market",
    "Sports Hall",
    "Community Park",
]
AREAS = [
    "Lakeview",
    "West End",
    "Riverside",
    "Northgate",
    "Hillcrest",
    "Greenfield",
    "Oakwood",
    "Central",
]


def generate():
    rng = np.random.default_rng(41)
    sites = [
        (f"FC-{i+101}", f"{area} {kind}", area, kind, rng.normal(0, 0.7))
        for i, (area, kind) in enumerate((a, k) for a in AREAS for k in TYPES)
    ]
    rows = []
    for day, date in enumerate(pd.date_range(end="2026-12-24", periods=90)):
        shift = (
            0.24 * np.sin(day * 0.77) + 0.30 * np.sin(day * 0.31) + rng.normal(0, 0.13)
        )
        for fid, name, area, kind, baseline in sites:
            load = baseline + shift + rng.normal(0, 0.78)
            visitors = int(np.clip(rng.normal(390 + load * 86, 165), 20, 1100))
            hours = round(float(np.clip(rng.normal(7 + 3 * load, 3), 0.5, 24)), 1)
            clean = round(float(np.clip(rng.normal(7 - load * 1.15, 1.3), 0.5, 10)), 1)
            odor = round(float(np.clip(rng.normal(3.1 + load * 1.1, 1.3), 0, 10)), 1)
            waste = int(np.clip(rng.normal(45 + load * 14, 17), 0, 100))
            complaints = int(rng.poisson(max(0.1, 1.65 + load * 1.15)))
            water = int(rng.random() > 0.07)
            # Simulated follow-up failure depends on observed and unobserved conditions.
            logit = (
                -1.32
                + 0.51 * (7 - clean)
                + 0.43 * (odor - 3)
                + 0.034 * (waste - 45)
                + 0.31 * (complaints - 1.6)
                + 0.0014 * (visitors - 390)
                + 0.118 * (hours - 7)
                + 0.7 * (1 - water)
                + rng.normal(0, 0.4)
            )
            rows.append(
                [
                    fid,
                    name,
                    area,
                    kind,
                    date.date(),
                    clean,
                    odor,
                    waste,
                    complaints,
                    visitors,
                    hours,
                    water,
                    int(rng.random() < 1 / (1 + np.exp(-logit))),
                ]
            )
    df = pd.DataFrame(
        rows,
        columns=[
            "facility_id",
            "name",
            "location",
            "type",
            "inspection_date",
            "cleanliness_score",
            "odor_score",
            "waste_level",
            "complaints",
            "footfall",
            "hours_since_cleaning",
            "water_availability",
            "audit_failed",
        ],
    )
    # Inject training-only quality issues for the cleaning exercise.
    for column in [
        "cleanliness_score",
        "odor_score",
        "waste_level",
        "hours_since_cleaning",
    ]:
        df.loc[rng.choice(2700, 16, replace=False), column] = np.nan
    df.loc[[3, 124, 504], "waste_level"] = 136
    df.loc[[31, 71], "footfall"] = -17
    df.loc[112, "footfall"] = 1930
    df = pd.concat([df, df.iloc[250:264]], ignore_index=True)
    df.to_csv(ROOT / "database/inspections.csv", index=False)


if __name__ == "__main__":
    generate()
