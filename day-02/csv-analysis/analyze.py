"""Summarize flat CSV or JSON records, including duplicates in numeric summaries."""

import json, csv, argparse, statistics, math
from pathlib import Path
from collections import defaultdict


def analyze(file, group, number):
    with file.open(encoding="utf-8-sig", newline="") as f:
        rows = (
            json.load(f) if file.suffix.lower() == ".json" else list(csv.DictReader(f))
        )
    if (
        not isinstance(rows, list)
        or not rows
        or not all(isinstance(r, dict) for r in rows)
    ):
        raise ValueError("Supply a nonempty table or array of objects")
    fields = set().union(*rows)
    if not {group, number} <= fields:
        raise ValueError("Unknown column")

    def blank(x):
        return x is None or not str(x).strip()

    missing = {k: sum(blank(r.get(k)) for r in rows) for k in sorted(fields)}
    groups = defaultdict(list)
    for r in rows:
        key = "Unspecified" if blank(r.get(group)) else str(r[group])
        values = groups[key]
        if not blank(r.get(number)):
            x = float(r[number])
            if not math.isfinite(x):
                raise ValueError("Expected a finite number")
            values.append(x)

    def stats(v):
        return dict(
            count=len(v),
            average=statistics.mean(v) if v else None,
            minimum=min(v, default=None),
            maximum=max(v, default=None),
        )

    return dict(
        records=len(rows),
        missing=missing,
        duplicates=len(rows) - len({json.dumps(r, sort_keys=True) for r in rows}),
        overall=stats([v for vals in groups.values() for v in vals]),
        categories={k: stats(v) for k, v in groups.items()},
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("file", type=Path)
    p.add_argument("--group", default="course")
    p.add_argument("--number", default="marks")
    args = p.parse_args()
    try:
        print(json.dumps(analyze(args.file, args.group, args.number), indent=2))
    except (OSError, ValueError, TypeError, csv.Error) as exc:
        p.error(str(exc))
