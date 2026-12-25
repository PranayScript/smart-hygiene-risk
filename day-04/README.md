# Day 04 • Predicting a failed facility audit

## Overview and problem
Estimate follow-up audit failure probability from six readings that an inspector can collect. Compare logistic regression with a depth-limited decision tree. All labels and records are simulated.

## Stack, architecture and feature selection
Python 3.12, scikit-learn, NumPy, pandas and Matplotlib. [Shared training code](../day-10/final-project/ml/train.py) reads the original synthetic CSV, validates it, generates training-period plots and fits an imputer, log transformation for complaint counts, standardisation and classifier. We select cleanliness, odour, waste, complaints, footfall and elapsed hours because all six are available at prediction time and required by the brief. The target, ID and site name are excluded. The date controls the split. Water availability is absent from the prediction form. Deployable coefficients, test predictions and metrics are copied here. No web service or configuration variables are required.

## Installation and execution
From day-04, with the Day 10 server stopped, run the following. The trainer rebuilds the shared Day 10 demo files as well.

```sh
python -m pip install -r ../day-10/final-project/requirements-train.txt
python preprocessing/prepare.py
python models/train.py
python evaluation/verify.py
python predictions/predict.py 4 6 80 3 540 12
```

The six arguments use the order above. The bundled model returns 98.2% and High. The three partition CSVs preserve missing values so the imputer can learn from training rows alone.

## Evaluation and challenges
We used the first 2,880 records to train, the next 720 to choose the lowest Brier loss and the last 720 to test. Logistic regression won with 0.120 validation loss compared with 0.147 for the tree. The test results use a 0.50 threshold.

| Model | Accuracy | Precision | Recall | F1 | ROC AUC | TN / FP / FN / TP |
|---|---:|---:|---:|---:|---:|---|
| Logistic regression | 85.0% | 80.3% | 75.9% | 78.0% | 0.924 | 420 / 47 / 61 / 192 |
| Decision tree | 81.0% | 77.1% | 65.2% | 70.7% | 0.886 | 418 / 49 / 88 / 165 |

![Training period](../day-10/final-project/ml/figures/trend.png)

A random row split could mix dates. Chronological separation tests later inspections at known sites. The generator uses a logistic relationship, so the comparison favours a model with that form. Future tests should hold out entire sites and use independent real audit labels.
