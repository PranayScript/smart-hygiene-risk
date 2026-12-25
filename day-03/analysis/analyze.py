import sys
from pathlib import Path
import pandas as pd

DAY = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(DAY.parent / "day-10/final-project"))
from ml.data import explore, split

df = pd.read_csv(DAY / "dataset/clean.csv", parse_dates=["inspection_date"])
training, _, _ = split(df)
print(*explore(training, DAY / "visualizations"), sep="\n")
