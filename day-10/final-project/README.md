# Smart Hygiene Risk Prediction System

**SiteSense** is an AI/ML demonstration for prioritising facility inspections. It estimates the chance of a simulated follow-up audit failure from six current readings. The PDF supplied the features and assignment requirements. It did not include real inspection data. The scores and performance below are suitable for a classroom demo only.

![Desktop dashboard](docs/overview.png)

## Problem and features

A supervisor with limited inspection time needs to decide which locations to revisit. The overview ranks sites by their latest predicted score and shows trends over 7, 14 or 30 days. Open a facility to review seven daily inspections or change its readings in a new assessment. The prediction includes the three strongest model contributions. Search, sort and filter facilities, export CSVs, compare models and inspect the training charts. History keeps the latest 100 submitted predictions in browser storage. Clearing site data removes them. No personal identifiers are needed.

## Installation, configuration and execution

From this folder, use Python 3.12. All runtime assets, including the model, SQLite snapshot and fonts, are bundled. No .env file, API key or external database is needed. No daily web assignment has to be running.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn backend.main:app --port 8000
```

Open [the dashboard](http://127.0.0.1:8000) or [interactive API documentation](http://127.0.0.1:8000/docs). On Windows you can instead double-click Start-Demo.cmd. For macOS, Linux, deployment and troubleshooting, see [DEPLOYMENT.md](DEPLOYMENT.md).

## Technology and architecture

- **Offline training** uses Python, NumPy, pandas, Matplotlib and scikit-learn. The generator creates a known simulation. The training script saves a portable fitted model, metrics, charts and a read-only demonstration database.
- **Backend** uses FastAPI and Uvicorn. The dashboard endpoint scores the last 30 days of the demo snapshot and caches them in memory. A separate stateless route validates complete readings and applies the same learned coefficients. The API server also serves the frontend, so no cross-origin setup is needed.
- **Frontend** uses HTML, CSS, JavaScript, Fetch, SVG and browser storage. The overview reflects a fixed inspection dataset ending 24 December 2026. New assessments are what-if scenarios and never overwrite inspections.
- **Database** uses SQLite. One row in facilities has many inspections. The composite primary key is (facility_id, inspection_date). Foreign keys and range checks protect the demo data. The 48 sites have 1,440 records in the 30-day display period. The complete 90-day source is in database/inspections.csv. See [schema.sql](database/schema.sql).

## API documentation

| Method and path | Result |
|---|---|
| GET /health | Service status and facility count |
| GET /api/dashboard | 30 daily aggregates and 48 latest inspection scores |
| GET /api/facilities/FC-101 | One site's 30 records in chronological order, or 404 for an unknown ID |
| GET /api/model | Data audit, partition sizes, coefficients and validation and test metrics |
| POST /api/predict | JSON score, probability, band, predicted_failure and signed contributions |
| GET /docs | Interactive examples and validation rules |

Send a JSON object with exactly the following six numeric fields. A missing field, unexpected key, number as text, invalid range or fractional visitor or complaint count returns HTTP 422.

```json
{
  "cleanliness_score": 4,
  "odor_score": 6,
  "waste_level": 80,
  "complaints": 3,
  "footfall": 540,
  "hours_since_cleaning": 12
}
```

| Field | Accepted value | Interpretation |
|---|---|---|
| cleanliness_score | 0–10 | Higher means cleaner |
| odor_score | 0–10 | Higher means stronger odour |
| waste_level | 0–100 | Bin fullness in percent |
| complaints | Integer 0–100 | Reports in 24 hours |
| footfall | Integer 0–10,000 | Visitors in 24 hours |
| hours_since_cleaning | 0–168 | Hours elapsed |

The example returns **98.2% High**. A rounded score below 30% is Low, from 30% up to 65% is Moderate, and 65% or higher is High. These are demonstration bands. The binary classification used for metrics uses an unrounded probability threshold of 0.50. Contributions are changes in log odds relative to the fitted training means. They are not causal estimates or percentage points.

## Data, feature selection and evaluation

The deterministic generator uses seed 41, six types of facility and eight areas. It simulates follow-up failures from a noisy logistic process. It injects duplicates, missing values and invalid readings in the training period. After removing 14 duplicates, 4,320 rows remain. We fit medians only to the training period, replace missing and impossible inputs, apply log(1 + complaints) to reduce skew, and standardise all six features. IQR flags identify unusual readings for review. Valid extreme observations remain.

All six inputs are specified by the brief and measurable before an audit. Facility identity and name could encourage memorisation, dates are reserved for splitting, the audit outcome is the label, and water availability is excluded because it is unavailable in the six-field assessment. The exploratory outputs include [statistics](ml/figures/summary.csv), [three findings](ml/figures/findings.md), two bars, a histogram, a scatter plot and a daily line chart.

| Phase | Dates in 2026 | Rows | Use |
|---|---|---:|---|
| Training | 26 Sep – 24 Nov | 2,880 | Fit preprocessing and both classifiers |
| Validation | 25 Nov – 9 Dec | 720 | Choose the smaller Brier probability error |
| Test | 10–24 Dec | 720 | Evaluate later dates once the model is chosen |

| Model | Validation Brier ↓ | Test accuracy | Precision | Recall | F1 | ROC AUC |
|---|---:|---:|---:|---:|---:|---:|
| Logistic regression | 0.120 | 85.0% | 80.3% | 75.9% | 78.0% | 0.924 |
| Decision tree | 0.147 | 81.0% | 77.1% | 65.2% | 70.7% | 0.886 |

Logistic regression had the lower validation probability error. On the separate test period it correctly flagged 192 failures, missed 61, correctly identified 420 passes and raised 47 false alarms. The simulator favours a logistic relationship and the same sites recur in each period. These results do not establish accuracy on real or previously unseen facilities.

## Testing and retraining

Stop Uvicorn before rebuilding. Run the commands below in this directory with the virtual environment active. In a new Windows PowerShell window you can replace `python` with `.\.venv\Scripts\python.exe`. Install training dependencies only if running the last three commands.

```sh
python -m pip install -r requirements-test.txt
python -m unittest discover -s tests -v
python -m pip install -r requirements-train.txt
python -m ml.generate
python -m ml.train
```

The generator replaces the synthetic CSV. The trainer replaces the demo database and ML outputs. It checks exported probabilities against scikit-learn for every test row. Rerun tests and restart Uvicorn afterwards. Use the Day 04 wrapper to refresh its copies of metrics, predictions and coefficients. Tests may show a Starlette warning about the test client transport. This does not affect predictions.

## Challenges, solutions and next steps

Running a full training stack on a small host costs memory. The web service loads only JSON coefficients and standardisation parameters and evaluates the learned logistic function. Rebuilding fails explicitly if an alternative algorithm wins, because its export format would need a separate implementation. New predictions stay in the user's browser so restarts cannot erase server-side user history.

For real use, collect independently reviewed labels, test on unseen sites, compare calibration by site type and choose thresholds against the cost of missed failures. Before storing real records, add authentication, rate limits, access policies and a durable managed database.

[Mobile view](docs/screen390.png) · [Assessment result](docs/result.png) · [Presentation walkthrough](PRESENTATION.md)
