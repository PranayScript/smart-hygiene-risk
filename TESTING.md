# Verification checklist

Run from the repository root unless a different folder is named. Use fresh local demonstration databases. The daily training apps and the final project use independent data.

| Scope | Check | Expected result |
|---|---|---|
| 01–02 | `python check_cli.py` | Exercises, CRUD, malformed data, CSV and JSON profiles pass using temporary files |
| 03 | Run clean.py, then analyze.py as in the daily README | 4,320 valid keys and five charts |
| 04 | `python day-04/evaluation/verify.py` with ML packages installed | Both confusion matrices and accuracy values match |
| 05–07 | Run `npm test` in day-07/node-api, then use each dashboard to add Tara, edit salary, search and delete | Changes persist across the clients served by the same API |
| 06–07 | Run `npm run build` in react-app and nextjs-app after npm ci | Vite and Next builds complete |
| 08 | Run six reports and `python day-09/api-integration/check.py` against the Day 08 service | All CRUD paths pass, invalid request gives 422 and protected delete gives 409 |
| 09 | Build and launch Angular, open a facility, submit an inspection and reload | History includes the new record |
| 10 | From day-10/final-project install requirements.txt and requirements-test.txt, then run `python -m unittest discover -s tests -v` | Five tests pass, including 720 exported probability comparisons |
| 10 | Open Overview, change chart period, follow a risk band, search and sort | Matching counts and facilities appear |
| 10 | Open a site, choose Assess this facility, submit readings, edit and repeat | Predictions change, the original snapshot stays unchanged |
| 10 | Open History, refresh, export CSV, clear history, review Model | Saved results are browser-local, metrics agree with the files |

## Verification performed for this package

The CLI checks, cleaning, chart export, model training, evaluation, Node test, Vite, Next and Angular builds, PostgreSQL migration, reports and HTTP integration checks were exercised on Linux. Chromium was used to verify the three employee CRUD flows, the Angular save and refresh flow and the Day 10 assessment, validation, export, history and navigation flows. The final dashboard was checked at widths from 350 to 1,440 pixels. The FastAPI tests also passed in a fresh Python 3.12 virtual environment. The Windows launcher and an external Render deployment have not been run. Use the deployment guide to verify your own URL.
