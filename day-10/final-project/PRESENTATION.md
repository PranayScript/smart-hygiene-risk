# Smart Hygiene Risk Prediction System • 12-minute presentation

Before starting, run the application and open the overview, the Model page in another tab and /docs. Keep the local server ready if the hosted service is asleep. The demo uses fictional data. Practise explaining the code and use your own words.

## 0–1 minute • The problem
Imagine managing 48 facilities. A team can only revisit a few sites today. Which ones should it check first? SiteSense estimates the chance that a facility will fail a follow-up audit. A person still decides what action to take. The 48 sites and all their outcomes were simulated because no labelled dataset accompanied the assignment.

## 1–2 minutes • Technology
Show the repository. Python and pandas prepare the data. NumPy generates the simulation. Matplotlib produces five exploratory charts. Scikit-learn trains the models. FastAPI serves predictions, SQLite provides a fixed demo dataset and JavaScript displays results. A single service serves both the site and API.

## 2–4 minutes • Data flow
Open ml/data.py and ml/train.py. Point out how a facility ID and date form a unique key. Explain why impossible waste readings become missing values, while a plausible busy day remains. Start with 4,334 rows and remove 14 duplicates. The first 60 days train the models, the next 15 select between them and the final 15 test performance. Only training values determine the medians and scaling parameters. Explain how using future information would distort the evaluation.

## 4–6 minutes • Model choice
Show Model. Both algorithms use cleanliness, odour, waste, complaints, visitor count and hours since cleaning. A lower Brier score indicates smaller squared probability errors. Logistic regression scored 0.120 on validation compared with 0.147 for the tree. The selected model classified 612 of 720 test rows correctly. It missed 61 of 253 actual failures, so a low score cannot guarantee a pass. The simulation itself uses a logistic relationship.

## 6–9 minutes • Live demonstration
1. Open Overview. Explain the 48 facilities and the 7, 14 and 30 day trend controls. Click High risk to filter the directory.
2. Open a site and show its seven recent inspections. Click Assess this facility, then choose Custom scenario.
3. Enter 4, 6, 80, 3, 540 and 12 in the displayed order. The result is 98.2% High. Explain that the strongest influences are measured relative to typical training readings.
4. Choose Change readings. Keep three complaints and 540 visitors. Change cleanliness to 8, odour to 2, waste to 20 and elapsed hours to 1. The result is 4.5% Low. This is a model comparison of two scenarios, not a measured cleaning effect.
5. Open History and export the CSV. Explain why the dashboard snapshot has not changed.
6. In /docs, expand POST /api/predict, use Try it out and submit the JSON in the README. Repeat with waste_level set to 130. The second request should fail validation with 422.

## 9–11 minutes • Engineering challenge
Open backend/scoring.py. A full training environment is unnecessary for inference. The model file stores feature means, scales, weights and the intercept. The scorer applies the complaint transform, standardises each input, adds its weighted contribution and converts the result to a probability. A missing transformation could silently change predictions. The trainer and tests compare the portable scorer with all 720 held-out scikit-learn predictions. Show the test output.

## 11–12 minutes • What another week would change
Start with independent audit labels and a facility-level holdout. Check calibration and calculate how many inspectors would be needed at different thresholds. Add protected accounts and durable shared records only after agreeing who should access them. Close by explaining that this project demonstrates a complete prediction workflow on simulated records.
