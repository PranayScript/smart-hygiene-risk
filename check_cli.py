"""Run Day 1 and 2 integration tests without modifying personal files."""

from pathlib import Path
from tempfile import TemporaryDirectory
import sys, subprocess, json

base = Path(__file__).parent


def run(script, *args, valid=True):
    result = subprocess.run(
        [sys.executable, base / script, *args], capture_output=True, text=True
    )
    assert (result.returncode == 0) == valid, (
        script,
        args,
        result.stdout,
        result.stderr,
    )
    return result.stdout


with TemporaryDirectory() as root:
    run("day-01/exercises/problems.py")
    run("day-02/python-exercises/scholarships.py")
    for folder in [
        "day-01/employee-management/employees.py",
        "day-02/management-system/students.py",
    ]:
        target = Path(root) / (Path(folder).stem + ".json")

        def cmd(*args, **kwargs):
            return run(folder, "--file", target, *args, **kwargs)

        cmd("add", "1", "Mina", "CSE", "50")
        cmd("add", "2", "Riya", "IT", "80")
        cmd("add", "1", "Mina", "CSE", "50", valid=False)
        cmd("update", "1", "Mina", "CSE", "60")
        cmd("update", "1", "Mina", "CSE", "-1", valid=False)
        assert len(json.loads(cmd("list"))) == 2
        if "employees.py" in folder:
            assert json.loads(cmd("search", "mina"))[0]["salary"] == "60"
            assert json.loads(cmd("department", "it"))[0]["name"] == "Riya"
            assert json.loads(cmd("highest"))["name"] == "Riya"
            assert float(json.loads(cmd("average"))) == 70
        else:
            assert (
                len(json.loads(cmd("list", "--search", "Mina", "--course", "CSE"))) == 1
            )
            assert json.loads(cmd("list", "--sort", "marks", "--desc"))[0]["roll"] == 2
            assert json.loads(cmd("stats"))["average"] == 70
            assert (
                json.loads(run("day-02/csv-analysis/analyze.py", target))["overall"][
                    "average"
                ]
                == 70
            )
        cmd("delete", "1")
        cmd("delete", "1", valid=False)
        assert len(json.loads(cmd("list"))) == 1
        target.write_text("{bad input")
        cmd("list", valid=False)
    data = json.loads(
        run("day-02/csv-analysis/analyze.py", base / "day-02/csv-analysis/sample.csv")
    )
    assert (data["records"], data["duplicates"], data["missing"]["marks"]) == (5, 1, 1)
print("Day 1 and Day 2 checks passed")
