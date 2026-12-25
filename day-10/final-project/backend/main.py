"""Serve the dashboard and its read-only demo API as one web service."""

import json
import sqlite3
from contextlib import closing
from functools import lru_cache
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, ConfigDict, Field
from .scoring import predict

ROOT = Path(__file__).resolve().parents[1]
DB = (ROOT / "database/demo.sqlite3").as_uri() + "?mode=ro"
MODEL = json.loads((ROOT / "ml/model.json").read_text())
REPORT = json.loads((ROOT / "ml/metrics.json").read_text())
app = FastAPI(
    title="Smart Hygiene Risk Prediction System",
    version="1.0",
    description="Educational model trained on synthetic inspections. Predictions are stateless.",
)


class Inspection(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, allow_inf_nan=False)
    cleanliness_score: float = Field(ge=0, le=10, description="10 means cleanest")
    odor_score: float = Field(ge=0, le=10, description="10 means strongest odour")
    waste_level: float = Field(ge=0, le=100, description="Bin fullness in percent")
    complaints: int = Field(ge=0, le=100, description="Complaints in 24 hours")
    footfall: int = Field(ge=0, le=10000, description="Visitors in 24 hours")
    hours_since_cleaning: float = Field(ge=0, le=168)


class Driver(BaseModel):
    field: str
    impact: float


class Result(BaseModel):
    score: float
    probability: float
    risk: str
    predicted_failure: bool
    drivers: list[Driver]


@lru_cache(maxsize=1)
def snapshot():
    with closing(sqlite3.connect(DB, uri=True)) as connection:
        connection.row_factory = sqlite3.Row
        query = """SELECT * FROM inspections JOIN facilities USING (facility_id)
                ORDER BY inspection_date,facility_id"""
        data = {}
        for rec in connection.execute(query):
            item = dict(rec)
            estimate = predict(item, MODEL)
            item.update(risk=estimate["risk"], score=estimate["score"])
            data.setdefault(item["inspection_date"], []).append(item)
    if not data:
        raise RuntimeError("Empty demo database")
    return data


@app.get("/health")
def health():
    return {"status": "ok", "facilities": len(list(snapshot().values())[-1])}


@app.post("/api/predict", response_model=Result)
def classify(body: Inspection):
    """Estimate follow-up audit failure. Band thresholds use the displayed percentage."""
    return predict(body.model_dump(), MODEL)


@app.get("/api/model")
def model_info():
    return {**REPORT, "terms": MODEL["terms"]}


@app.get("/api/dashboard")
def overview():
    series = []
    for day, records in snapshot().items():
        series.append(
            dict(
                date=day,
                average=round(sum(r["score"] for r in records) / len(records), 1),
                high=sum(r["risk"] == "High" for r in records),
                low=sum(r["risk"] == "Low" for r in records),
                moderate=sum(r["risk"] == "Moderate" for r in records),
                cleanliness=round(
                    sum(r["cleanliness_score"] for r in records) / len(records), 2
                ),
            )
        )
    latest = snapshot()[series[-1]["date"]]
    return {
        "series": series,
        "facilities": sorted(latest, key=lambda x: -x["score"]),
        "synthetic": True,
    }


@app.get("/api/facilities/{facility_id}")
def facility(facility_id: str):
    records = [
        r
        for group in snapshot().values()
        for r in group
        if r["facility_id"] == facility_id
    ]
    if not records:
        raise HTTPException(404, "Facility not found")
    return records


app.mount("/figures", StaticFiles(directory=ROOT / "ml/figures"), name="plots")
app.mount("/", StaticFiles(directory=ROOT / "frontend", html=True), name="dashboard")
