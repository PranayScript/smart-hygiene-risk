"""Shared validation, chronological partitions and training-only exploration."""

from pathlib import Path
import pandas as pd
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
BOUNDS = {
    "cleanliness_score": 10,
    "odor_score": 10,
    "waste_level": 100,
    "complaints": 100,
    "footfall": 10000,
    "hours_since_cleaning": 168,
}
FEATURES = list(BOUNDS)
TARGET = "audit_failed"


def load(path=ROOT / "database/inspections.csv"):
    raw = pd.read_csv(path)
    df = raw.drop_duplicates().copy()
    keys = ["facility_id", "inspection_date"]
    if df.duplicated(keys).any() or df[keys].isna().any().any():
        raise ValueError(
            "Each site needs exactly one unambiguous row per inspection date"
        )
    df["inspection_date"] = pd.to_datetime(df.inspection_date, errors="raise")
    if (
        not df[TARGET].isin([0, 1]).all()
        or not df.water_availability.isin([0, 1]).all()
    ):
        raise ValueError("Invalid audit or water flag")
    report = {
        "raw_rows": len(raw),
        "duplicates": len(raw) - len(df),
        "missing": {},
        "invalid": {},
        "iqr_outliers": {},
    }
    for field, maximum in BOUNDS.items():
        report["missing"][field] = int(df[field].isna().sum())
        values = pd.to_numeric(df[field], errors="coerce")
        valid = values.between(0, maximum)
        if field in ["complaints", "footfall"]:
            valid &= values.mod(1).eq(0)
        report["invalid"][field] = int((df[field].notna() & ~valid).sum())
        df[field] = values.where(valid)
    df = df.sort_values(["inspection_date", "facility_id"]).reset_index(drop=True)
    train, _, _ = split(df)
    for field in FEATURES:
        q1, q3 = train[field].quantile([0.25, 0.75])
        margin = 1.5 * (q3 - q1)
        report["iqr_outliers"][field] = int(
            ((train[field] < q1 - margin) | (train[field] > q3 + margin)).sum()
        )
    return df, report


def split(df):
    dates = df.inspection_date.unique()
    if len(dates) < 45:
        raise ValueError("Need at least 45 inspection days")
    valid_start, test_start = dates[-30], dates[-15]
    return (
        df[df.inspection_date < valid_start],
        df[df.inspection_date.between(valid_start, test_start, inclusive="left")],
        df[df.inspection_date >= test_start],
    )


def explore(frame, folder):
    import matplotlib

    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    folder = Path(folder)
    folder.mkdir(exist_ok=True, parents=True)
    summary = frame[FEATURES].describe().T
    summary["correlation_with_failure"] = frame[FEATURES].corrwith(frame[TARGET])
    summary.round(4).to_csv(folder / "summary.csv")
    by_type = frame.groupby("type").cleanliness_score.mean().sort_values()
    by_area = frame.groupby("location").complaints.mean().sort_values()
    compare = frame.groupby(frame.waste_level.ge(70))[TARGET].mean()
    findings = [
        f"{by_type.index[0]} has the lowest mean cleanliness score ({by_type.iloc[0]:.2f}/10).",
        f"{by_area.index[-1]} averages the most complaints per inspection ({by_area.iloc[-1]:.2f}).",
        f"Failure rates are {compare[True]:.1%} at waste levels of at least 70% and {compare[False]:.1%} below 70%.",
    ]
    (folder / "findings.md").write_text(
        "# Fictional training period\n\n"
        + "\n".join("- " + s for s in findings)
        + "\n",
        encoding="utf8",
    )
    for name, title in [
        ("cleanliness", "Mean cleanliness by facility type"),
        ("complaints", "Mean complaints by area"),
        ("waste", "Waste level distribution"),
        ("traffic", "Footfall and cleanliness"),
        ("trend", "Daily audit failures"),
    ]:
        fig, ax = plt.subplots(figsize=(8, 4.6), layout="constrained")
        if name == "cleanliness":
            ax.barh(by_type.index, by_type, color="#5146d6")
            ax.set(xlim=(0, 10), xlabel="Cleanliness score / 10")
        elif name == "complaints":
            ax.barh(by_area.index, by_area, color="#0f9488")
            ax.set_xlabel("Complaints per inspection")
        elif name == "waste":
            ax.hist(
                frame.waste_level,
                bins=np.arange(0, 101, 5),
                color="#5146d6",
                rwidth=0.92,
            )
            ax.set(xlabel="Waste level (%)", ylabel="Inspections")
        elif name == "traffic":
            ax.scatter(
                frame.footfall,
                frame.cleanliness_score,
                alpha=0.19,
                s=12,
                color="#0f9488",
            )
            ax.set(xlabel="Visitors per day", ylabel="Cleanliness score / 10")
        else:
            daily = frame.groupby("inspection_date")[TARGET].mean() * 100
            ax.plot(daily.index, daily, color="#5146d6", lw=2)
            ax.set_ylabel("Failed audits (%)")
            fig.autofmt_xdate()
        ax.set_title(title, loc="left", fontsize=15, weight="bold", pad=15)
        ax.spines[["top", "right"]].set_visible(False)
        ax.grid(axis="x" if name in ("cleanliness", "complaints") else "y", alpha=0.18)
        ax.set_axisbelow(True)
        fig.savefig(folder / (name + ".png"), dpi=145, bbox_inches="tight")
        plt.close(fig)
    return findings
