"""Student records with durable writes, validation and group statistics."""

import json, argparse, statistics
from dataclasses import dataclass, asdict
from pathlib import Path


@dataclass
class Student:
    roll: int
    name: str
    course: str
    marks: float

    def __post_init__(self):
        if (
            self.roll < 1
            or not self.name.strip()
            or not self.course.strip()
            or not 0 <= self.marks <= 100
        ):
            raise ValueError(
                "Provide positive roll, name, course and marks from 0 to 100"
            )


class Register:
    def __init__(self, path):
        self.path = path
        entries = json.loads(path.read_text(encoding="utf8")) if path.exists() else []
        if not isinstance(entries, list):
            raise ValueError("Expected a list of student records")
        self._students = {s.roll: s for s in (Student(**e) for e in entries)}
        if len(entries) != len(self._students):
            raise ValueError("Duplicate roll number in data file")

    def change(self, action, roll, student=None):
        records = self._students.copy()
        if action == "add" and roll in records:
            raise ValueError("Duplicate roll")
        if action != "add" and roll not in records:
            raise ValueError("No such student")
        if action == "delete":
            del records[roll]
        else:
            records[roll] = student
        tmp = self.path.with_suffix(".tmp")
        tmp.write_text(
            json.dumps([asdict(s) for s in records.values()], indent=2), encoding="utf8"
        )
        tmp.replace(self.path)
        self._students = records

    def report(self, query, course, sort, descending, stats):
        rows = [
            s
            for s in self._students.values()
            if query.casefold() in f"{s.roll} {s.name}".casefold()
            and (not course or s.course.casefold() == course.casefold())
        ]
        if stats:
            marks = [s.marks for s in rows]
            return dict(
                count=len(rows),
                average=statistics.mean(marks) if rows else None,
                minimum=min(marks, default=None),
                maximum=max(marks, default=None),
            )
        return [
            asdict(s)
            for s in sorted(rows, key=lambda s: getattr(s, sort), reverse=descending)
        ]


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument(
        "--file", type=Path, default=Path(__file__).with_name("students.local.json")
    )
    subs = cli.add_subparsers(dest="action", required=True)
    for action in ("add", "update", "delete", "list", "stats"):
        p = subs.add_parser(action)
        if action in ("add", "update", "delete"):
            p.add_argument("roll", type=int)
            if action != "delete":
                p.add_argument("name", type=str.strip)
                p.add_argument("course", type=str.strip)
                p.add_argument("marks", type=float)
        else:
            p.add_argument("--search", default="")
            p.add_argument("--course")
            p.add_argument("--sort", choices=Student.__annotations__, default="roll")
            p.add_argument("--desc", action="store_true")
    args = cli.parse_args()
    try:
        register = Register(args.file)
        if args.action in ("stats", "list"):
            print(
                json.dumps(
                    register.report(
                        args.search,
                        args.course,
                        args.sort,
                        args.desc,
                        args.action == "stats",
                    ),
                    indent=2,
                )
            )
        else:
            item = (
                None
                if args.action == "delete"
                else Student(args.roll, args.name, args.course, args.marks)
            )
            register.change(args.action, args.roll, item)
            print("Saved")
    except (ValueError, TypeError, OSError, AttributeError) as err:
        cli.error(str(err))
