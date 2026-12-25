# Day 01 • Employee register

## Overview and problem
A supervisor needs a searchable list of monthly salaries without setting up a database. The command line program supports adding, replacing, deleting, listing, searching, filtering by department, finding the highest salary and calculating the mean.

## Stack and design
Python 3.12 standard library only. The command parser calls a single operation on a list of employees. Each JSON record has a unique string ID, name, department and a salary stored as an exact decimal string. Reads scan the list in linear time. The 18 self-checking exercises also cover stack and queue operations, recursion, sorting and binary search.

## Install and run
Install Python and run these commands from day-01. On Windows, use `py -3.12` if `python` is unavailable. No environment variables or API are needed.

```sh
python exercises/problems.py
python employee-management/employees.py add E1 "Mira Rao" IT 42000
python employee-management/employees.py add E2 "Kiran Sen" Operations 50000
python employee-management/employees.py search Mira
python employee-management/employees.py update E1 "Mira Rao" IT 46000
python employee-management/employees.py department IT
python employee-management/employees.py list
python employee-management/employees.py highest
python employee-management/employees.py average
python employee-management/employees.py delete E2
```
The mean before deletion is 48000.00. The default file is employees.local.json alongside the script. Pass `--file other.json` before a command to isolate another run. Run `python check_cli.py` from the repository root to test both registers.

## Challenge and improvement
A failed salary validation must leave the old record intact. Changes are written to a temporary file after validation, then moved into place. Add locking or use a transactional store for concurrent writers.
