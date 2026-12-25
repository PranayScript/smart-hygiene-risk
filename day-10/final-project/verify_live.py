"""Verify the demo on localhost or a deployed HTTPS service. Uses the standard library."""

import argparse
import json
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("url", nargs="?", default="http://127.0.0.1:8000")
url = parser.parse_args().url.rstrip("/")
target = urlsplit(url)
if (
    target.scheme not in ("http", "https")
    or not target.netloc
    or target.path
    or target.query
    or target.fragment
):
    parser.error("Supply only the full base URL including http or https")


def check(route, body=None, status=200):
    request = Request(
        url + route,
        data=json.dumps(body).encode() if body else None,
        headers={"Accept": "application/json", "Content-Type": "application/json"},
    )
    try:
        response = urlopen(request, timeout=120)
    except HTTPError as e:
        response = e
    with response:
        if response.status != status:
            raise ValueError(
                f"{route} returned HTTP {response.status}, expected {status}"
            )
        return json.load(response)


try:
    health = check("/health")
    if health.get("status") != "ok" or health.get("facilities") != 48:
        raise ValueError("Expected an active model and 48 demo sites")
    fields = [
        "cleanliness_score",
        "odor_score",
        "waste_level",
        "complaints",
        "footfall",
        "hours_since_cleaning",
    ]
    for values, expected, band in [
        ([4, 6, 80, 3, 540, 12], 98.2, "High"),
        ([9, 1, 15, 0, 140, 1], 0.3, "Low"),
    ]:
        sample = dict(zip(fields, values))
        result = check("/api/predict", sample)
        if result.get("score") != expected or result.get("risk") != band:
            raise ValueError(
                f"Prediction differs from the bundled model. Expected {expected}% {band}"
            )
        print(f"Verified {expected}% {band}")
    check("/api/predict", {**sample, "waste_level": 130}, 422)
    print("All checks passed, including invalid input rejection.")
except (ValueError, URLError, TimeoutError) as problem:
    parser.exit(1, f"Check failed. {problem}\n")
