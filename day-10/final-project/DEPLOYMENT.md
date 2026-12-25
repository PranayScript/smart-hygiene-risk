# Run locally and deploy to Render

Deploy the **Day 10 AI/ML project**. The Python server hosts both the dashboard and REST API. You only need Python for local use, plus Git and accounts on GitHub and Render for a live demo. No JavaScript build, cloud database, API keys or paid add-ons are required.

## 1. Extract and run locally

1. Right-click the ZIP and choose Extract All. Open the folder that contains day-01 through day-10. This is the repository root.
2. Install [Python 3.12](https://www.python.org/downloads/) with the Windows Python launcher and [Git](https://git-scm.com/downloads). Reopen the terminal after installation.
3. Open day-10 and then final-project. On Windows double-click Start-Demo.cmd. It creates an isolated environment, installs the packages and starts the server. Alternatively, open PowerShell in final-project and run the following commands.

```powershell
py -3.12 --version
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

On macOS or Linux, open a terminal in the same final-project folder.

```sh
python3.12 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

Keep the terminal open and visit [the local app](http://127.0.0.1:8000). Check [health](http://127.0.0.1:8000/health) for status ok and 48 facilities. Select New assessment. Enter 4, 6, 80, 3, 540 and 12 in form order. Predict risk should give **98.2% High**. Use Ctrl+C to stop the server. Opening frontend/index.html directly will bypass the API.

## 2. Put the repository on GitHub

1. Sign in and visit [New repository](https://github.com/new). Choose a name such as smart-hygiene-risk. Choose Private unless your evaluator needs public access. Leave README, .gitignore and licence unselected, then create the repository. Copy its HTTPS URL from Quick setup.
2. Open PowerShell in the folder containing day-01 through day-10. If you are in final-project, run `cd ../..` first. Check the included history.

```powershell
git status
git log --oneline -5
```

3. The packaged repository has a main branch with no remote. Paste the HTTPS URL into the prompt created by the first command below. Authorise GitHub in your browser when prompted.

```powershell
git remote add origin (Read-Host "Paste your GitHub HTTPS repository URL")
git remote -v
git push -u origin main
```

On macOS or Linux use `read -r REPO_URL`, paste the URL on the next line and press Enter. Run `git remote add origin "$REPO_URL"` and `git push -u origin main`.

4. Refresh GitHub. The repository must show day-10/final-project/requirements.txt and database/demo.sqlite3 inside final-project. If the top level shows another folder named intern-week-1, adjust the Render root below to match the actual path.

If your extractor removed .git, first try extracting the original ZIP with another utility to retain history. If unavailable, run these fallback commands at the repository root. Inspect staged paths to ensure no private files are included. Git may request your name and email for this new commit.

```sh
git init -b main
git add .
git status --short
git commit -m "Add training exercises and facility risk application"
```

If origin already exists, inspect `git remote -v` and use the existing correct URL. Avoid overwriting a repository that already contains work.

## 3. Create a Render Web Service

1. Sign in at [Render](https://dashboard.render.com/). Choose New and then Web Service. Connect GitHub and grant access to the selected repository.
2. Choose the repository and configure the following settings. Copy the commands exactly, including the dollar sign. The root directory is relative to the repository root.

| Setting | Value |
|---|---|
| Name | Choose an available service name |
| Branch | main |
| Language | Python 3 |
| Root Directory | day-10/final-project |
| Build Command | `pip install -r requirements.txt` |
| Start Command | `uvicorn backend.main:app --host 0.0.0.0 --port $PORT` |
| Instance type | Free, if available in your workspace |
| Advanced health check path | /health |

3. The bundled .python-version files request Python 3.12. No environment variable is required. If a conflicting Python version is already set, remove it or set PYTHON_VERSION to a full supported version such as 3.12.16. Render supplies PORT. Leave database and disk options empty. The application reads a bundled SQLite snapshot, and history is local to each browser.
4. Select Deploy Web Service. Watch the logs for application startup and the Live status. Copy the HTTPS address Render assigns. The name and URL depend on your account.

## 4. Verify the live service

- Visit the assigned URL. The dashboard should show 48 facilities. Open /health on the same domain and check for `{"status":"ok","facilities":48}`.
- Open /docs. Expand POST /api/predict, choose Try it out, paste the body below and click Execute.

```json
{"cleanliness_score":4,"odor_score":6,"waste_level":80,"complaints":3,"footfall":540,"hours_since_cleaning":12}
```

- Expect HTTP 200 with score 98.2 and risk High. Set waste_level to 130 and expect HTTP 422. The dashboard's History only records submissions made in the dashboard.
- Test 9, 1, 15, 0, 140 and 1 in the form. The result is 0.3% Low. Save your dashboard and /docs links for the presentation.

You can also run `python verify_live.py` from final-project to check a running local server. For a deployed service open PowerShell in final-project and run `py -3.12 verify_live.py (Read-Host "Paste your Render HTTPS address")`. It checks health, both sample predictions and the invalid-input response.

## 5. Updates and troubleshooting

After changing code, use `git status`, stage only intended files, commit and push to main. With auto-deploy enabled, changes under the configured root trigger a new build. Watch the deploy logs and repeat the checks.

| Symptom | Fix |
|---|---|
| py is missing | Install Python with its launcher or use python instead of py -3.12 if python --version reports 3.12 |
| requirements.txt or backend cannot be found | Open final-project locally or correct Root Directory in Render |
| Port 8000 is busy | Use --port 8001 locally and open the matching URL |
| Dashboard has no data | Check /health and verify database/demo.sqlite3, ml/model.json and ml/metrics.json were pushed |
| Push rejected | Check the account and use a new empty repository. Do not force-push |
| Slow first request | Free services can sleep after 15 idle minutes and take about a minute to wake. Open the URL early and keep a local demo ready |
| History differs across devices | Each browser and origin stores its own last 100 assessments. Export a CSV before clearing browser data |

The free plan is intended for demonstrations. Its filesystem is temporary. Use synthetic data only. A real deployment would need independent validation, access controls and a durable database for shared history.

## Official instructions

[GitHub local projects](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github) · [FastAPI on Render](https://render.com/docs/deploy-fastapi) · [Root directory](https://render.com/docs/monorepo-support) · [Python versions](https://render.com/docs/python-version) · [Free plan limits](https://render.com/docs/free)
