"""Portable logistic regression inference. Coefficients come from the fitted pipeline."""

import math


def predict(values, model):
    terms = []
    logit = model["intercept"]
    for rule in model["terms"]:
        key = rule["field"]
        v = values[key]
        if key == "complaints":
            v = math.log1p(v)
        contribution = (v - rule["mean"]) / rule["scale"] * rule["weight"]
        logit += contribution
        terms.append({"field": key, "impact": round(contribution, 4)})
    probability = 1 / (1 + math.exp(-logit))
    score = round(probability * 100, 1)
    risk = "High" if score >= 65 else "Moderate" if score >= 30 else "Low"
    return {
        "score": score,
        "risk": risk,
        "probability": probability,
        "predicted_failure": probability >= 0.5,
        "drivers": sorted(terms, key=lambda x: abs(x["impact"]), reverse=True),
    }
