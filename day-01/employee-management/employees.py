"""Employee register with a persistent local JSON file."""

import argparse
import json
from pathlib import Path
from decimal import Decimal, InvalidOperation


def execute(args, path):
    rows = json.loads(path.read_text(encoding="utf8")) if path.exists() else []
    if not isinstance(rows, list) or not all(
        isinstance(row, dict) and {"id", "name", "department", "salary"} <= row.keys()
        for row in rows
    ):
        raise ValueError("Unexpected employee file format")
    action = args.action
    if action in ("add", "update", "delete"):
        found = next((row for row in rows if row["id"] == args.id), None)
        if action == "add" and found:
            raise ValueError("ID already exists")
        if action != "add" and not found:
            raise ValueError("Employee not found")
        if found:
            rows.remove(found)
        if action != "delete":
            pay = Decimal(args.salary)
            if not pay.is_finite() or pay < 0 or pay != pay.quantize(Decimal(".01")):
                raise ValueError(
                    "Use a nonnegative salary with at most two decimal places"
                )
            if not all(x.strip() for x in [args.id, args.name, args.department]):
                raise ValueError("ID, name and department cannot be blank")
            rows.append(
                dict(
                    id=args.id,
                    name=args.name.strip(),
                    department=args.department.strip(),
                    salary=str(pay),
                )
            )
        temp = path.with_suffix(".tmp")
        temp.write_text(json.dumps(rows, indent=2), encoding="utf8")
        temp.replace(path)
        return {"operation": action, "id": args.id}
    if action == "search":
        return [
            r
            for r in rows
            if args.query.casefold() in (r["name"] + " " + r["id"]).casefold()
        ]
    if action == "department":
        return [r for r in rows if r["department"].casefold() == args.query.casefold()]
    if not rows:
        return []
    if action == "highest":
        return max(rows, key=lambda r: Decimal(r["salary"]))
    if action == "average":
        return str(round(sum(Decimal(r["salary"]) for r in rows) / len(rows), 2))
    return rows


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--file", type=Path, default=Path(__file__).with_name("employees.local.json")
    )
    commands = parser.add_subparsers(dest="action", required=True)
    for name in (
        "add",
        "update",
        "delete",
        "search",
        "department",
        "highest",
        "average",
        "list",
    ):
        command = commands.add_parser(name)
        if name in ("add", "update", "delete"):
            command.add_argument("id", type=str.strip)
        if name in ("add", "update"):
            for field in ("name", "department", "salary"):
                command.add_argument(field)
        if name in ("search", "department"):
            command.add_argument("query")
    options = parser.parse_args()
    try:
        print(json.dumps(execute(options, options.file), indent=2))
    except (ValueError, OSError, InvalidOperation) as exc:
        parser.error(str(exc))
