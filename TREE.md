# Submission structure

All 165 tracked files are listed below. Git metadata, virtual environments, installed dependencies and build caches are omitted.

```text
intern-week-1/
├── day-01/
│   ├── employee-management/
│   │   └── employees.py
│   ├── exercises/
│   │   └── problems.py
│   └── README.md
├── day-02/
│   ├── csv-analysis/
│   │   ├── analyze.py
│   │   └── sample.csv
│   ├── management-system/
│   │   └── students.py
│   ├── python-exercises/
│   │   └── scholarships.py
│   └── README.md
├── day-03/
│   ├── analysis/
│   │   └── analyze.py
│   ├── data-cleaning/
│   │   ├── clean.py
│   │   └── quality.json
│   ├── dataset/
│   │   ├── clean.csv
│   │   └── raw.csv
│   ├── visualizations/
│   │   ├── cleanliness.png
│   │   ├── complaints.png
│   │   ├── findings.md
│   │   ├── summary.csv
│   │   ├── traffic.png
│   │   ├── trend.png
│   │   └── waste.png
│   └── README.md
├── day-04/
│   ├── dataset/
│   │   ├── test.csv
│   │   ├── train.csv
│   │   └── validation.csv
│   ├── evaluation/
│   │   ├── metrics.json
│   │   └── verify.py
│   ├── models/
│   │   ├── model.json
│   │   └── train.py
│   ├── predictions/
│   │   ├── predict.py
│   │   └── predictions.csv
│   ├── preprocessing/
│   │   └── prepare.py
│   └── README.md
├── day-05/
│   ├── employee-dashboard/
│   │   ├── app.js
│   │   ├── index.html
│   │   └── style.css
│   ├── javascript/
│   │   └── api.js
│   ├── README.md
│   └── dashboard.png
├── day-06/
│   ├── react-app/
│   │   ├── index.html
│   │   ├── main.tsx
│   │   ├── package-lock.json
│   │   ├── package.json
│   │   ├── style.css
│   │   ├── tsconfig.json
│   │   └── vite.config.js
│   ├── typescript/
│   │   └── employee.ts
│   ├── README.md
│   └── dashboard.png
├── day-07/
│   ├── nextjs-app/
│   │   ├── app/
│   │   │   ├── employees/
│   │   │   │   ├── [id]/
│   │   │   │   │   └── page.jsx
│   │   │   │   ├── create/
│   │   │   │   │   └── page.jsx
│   │   │   │   ├── directory.jsx
│   │   │   │   ├── editor.jsx
│   │   │   │   └── page.jsx
│   │   │   ├── data.js
│   │   │   ├── error.jsx
│   │   │   ├── layout.jsx
│   │   │   ├── loading.jsx
│   │   │   ├── page.jsx
│   │   │   └── style.css
│   │   ├── .env.example
│   │   ├── next.config.mjs
│   │   ├── package-lock.json
│   │   └── package.json
│   ├── node-api/
│   │   ├── controllers/
│   │   │   └── employees.js
│   │   ├── middleware/
│   │   │   └── errors.js
│   │   ├── models/
│   │   │   └── employee.js
│   │   ├── routes/
│   │   │   └── employees.js
│   │   ├── services/
│   │   │   └── registry.js
│   │   ├── utils/
│   │   │   └── problem.js
│   │   ├── .env.example
│   │   ├── api.test.js
│   │   ├── app.js
│   │   ├── package-lock.json
│   │   ├── package.json
│   │   └── server.js
│   ├── README.md
│   └── dashboard.png
├── day-08/
│   ├── database/
│   │   ├── schema.sql
│   │   └── seed.sql
│   ├── laravel-api/
│   │   ├── app/
│   │   │   ├── Http/
│   │   │   │   └── Controllers/
│   │   │   │       └── RegistryController.php
│   │   │   └── Models/
│   │   │       ├── Complaint.php
│   │   │       ├── Facility.php
│   │   │       ├── Inspection.php
│   │   │       └── User.php
│   │   ├── bootstrap/
│   │   │   ├── cache/
│   │   │   │   └── .gitignore
│   │   │   ├── app.php
│   │   │   └── providers.php
│   │   ├── config/
│   │   │   └── .gitignore
│   │   ├── database/
│   │   │   └── migrations/
│   │   │       └── 2026_01_01_000001_create_facility_registry.php
│   │   ├── public/
│   │   │   └── index.php
│   │   ├── routes/
│   │   │   └── api.php
│   │   ├── storage/
│   │   │   ├── framework/
│   │   │   │   ├── cache/
│   │   │   │   │   └── .gitignore
│   │   │   │   ├── sessions/
│   │   │   │   │   └── .gitignore
│   │   │   │   └── views/
│   │   │   │       └── .gitignore
│   │   │   └── logs/
│   │   │       └── .gitignore
│   │   ├── .env.example
│   │   ├── artisan
│   │   ├── composer.json
│   │   └── composer.lock
│   ├── sql/
│   │   └── reports.sql
│   └── README.md
├── day-09/
│   ├── angular-app/
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   └── summary.ts
│   │   │   ├── models/
│   │   │   │   └── records.ts
│   │   │   ├── pages/
│   │   │   │   ├── detail.ts
│   │   │   │   └── overview.ts
│   │   │   ├── services/
│   │   │   │   └── api.ts
│   │   │   ├── index.html
│   │   │   ├── main.ts
│   │   │   └── style.css
│   │   ├── angular.json
│   │   ├── package-lock.json
│   │   ├── package.json
│   │   ├── proxy.json
│   │   └── tsconfig.json
│   ├── api-integration/
│   │   └── check.py
│   ├── README.md
│   ├── dashboard.png
│   └── inspection.png
├── day-10/
│   └── final-project/
│       ├── backend/
│       │   ├── __init__.py
│       │   ├── main.py
│       │   └── scoring.py
│       ├── database/
│       │   ├── demo.sqlite3
│       │   ├── inspections.csv
│       │   └── schema.sql
│       ├── docs/
│       │   ├── overview.png
│       │   ├── result.png
│       │   └── screen390.png
│       ├── frontend/
│       │   ├── fonts/
│       │   │   ├── DMSans_400Regular.ttf
│       │   │   ├── DMSans_700Bold.ttf
│       │   │   └── OFL.txt
│       │   ├── app.js
│       │   ├── index.html
│       │   ├── logo.svg
│       │   └── style.css
│       ├── ml/
│       │   ├── figures/
│       │   │   ├── cleanliness.png
│       │   │   ├── complaints.png
│       │   │   ├── findings.md
│       │   │   ├── summary.csv
│       │   │   ├── traffic.png
│       │   │   ├── trend.png
│       │   │   └── waste.png
│       │   ├── __init__.py
│       │   ├── data.py
│       │   ├── generate.py
│       │   ├── metrics.json
│       │   ├── model.json
│       │   ├── predictions.csv
│       │   └── train.py
│       ├── tests/
│       │   └── test_api.py
│       ├── .python-version
│       ├── DEPLOYMENT.md
│       ├── PRESENTATION.md
│       ├── README.md
│       ├── Start-Demo.cmd
│       ├── requirements-test.txt
│       ├── requirements-train.txt
│       ├── requirements.txt
│       └── verify_live.py
├── .gitignore
├── .python-version
├── Deployment-Guide.pdf
├── README.md
├── TESTING.md
├── TREE.md
└── check_cli.py
```
