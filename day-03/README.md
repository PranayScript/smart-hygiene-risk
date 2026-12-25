# Day 03 • Facility inspection analysis

## Overview and problem
Explore sanitation patterns while keeping duplicates and impossible readings out of the analysis. The PDF supplied a field list. The 48 facilities and all of their inspections are synthetic. The generation code is in [Day 10](../day-10/final-project/ml/generate.py).

## Stack and architecture
Python 3.12, NumPy, pandas and Matplotlib. Keep all day folders together. Both scripts import [shared checks and plots](../day-10/final-project/ml/data.py). The key is facility ID plus inspection date. Raw CSV becomes a clean CSV, a quality audit, summary statistics, a findings file and five charts. No database server, API or environment variables are required.

## Installation and execution
Run from day-03 in a Python environment.

```sh
python -m pip install -r ../day-10/final-project/requirements-train.txt
python data-cleaning/clean.py
python analysis/analyze.py
```

## Results and challenges
The audit found 4,334 raw rows, 14 repeated rows, 64 missing cells and five invalid readings. It retained 4,320 distinct inspections. Invalid entries become missing values and use medians fitted on the first 60 days. The IQR rule flags statistical outliers in that period. Plausible extremes remain because a busy day can be meaningful. Only those 60 training days inform the plots and findings.

- Community parks have the lowest mean cleanliness by type at 6.55 out of 10.
- Greenfield has the most complaints per inspection at 1.94 on average.
- Simulated failures occur in 78.6% of readings at 70% waste or above and 27.8% below that level. This relationship reflects the simulator.

![Mean cleanliness](visualizations/cleanliness.png)

See [complaints](visualizations/complaints.png), [histogram](visualizations/waste.png), [scatter plot](visualizations/traffic.png) and [time series](visualizations/trend.png). Future work could compare findings with verified inspection records.
