# Day 02 • Student records and table profiler

## Overview and problem
Manage student marks across courses and detect quality issues in imported tables. The register supports create, update, delete, filtered searches, sorting and summary statistics. The independent profiler accepts CSV or a JSON array of objects.

## Stack and architecture
Python 3.12 standard library. Student validates individual records. Register indexes students by a unique positive roll number, writes JSON atomically and reports over the requested subset. Each row stores roll, name, course and marks from 0 through 100. The scholarship example demonstrates inheritance and encapsulation.

## Install and run
No extra packages, API or environment variables are required. Run from day-02.

```sh
python python-exercises/scholarships.py
python management-system/students.py add 1 "Ira Shah" CSE 82
python management-system/students.py add 2 "Rohan Rao" IT 74
python management-system/students.py update 2 "Rohan Rao" IT 79
python management-system/students.py list --search Ira --course CSE
python management-system/students.py list --sort marks --desc
python management-system/students.py stats
python csv-analysis/analyze.py management-system/students.local.json
python csv-analysis/analyze.py csv-analysis/sample.csv --group course --number marks
python management-system/students.py delete 2
```

## Challenge and improvement
Blank marks should not count as zeros. The profiler skips them in numeric summaries and counts them in the missing-value report. It reports exact row duplicates and still includes them in raw statistics. The example CSV has five rows, one duplicate and one missing mark. Future work could add a switch to summarize only unique rows.
