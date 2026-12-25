# Day 09 • Angular facility inspections

## Overview and problem
Inspectors need a searchable facility directory with inspection history and a validated entry form. The dashboard shows facility, maintenance and inspection counts, status filtering, location sorting and last cleanliness scores.

## Architecture and stack
Angular 21, TypeScript, reactive forms, HttpClient, RxJS forkJoin, signals and the [Day 08 PostgreSQL API](../day-08/README.md). The overview renders reusable count components. The /facilities/:id page loads the site, inspectors and reports. Each inspection belongs to one site and one user. No login or route guard is needed for the local practice dataset.

## Installation and execution
Install Node.js 24. First follow Day 08 and keep Laravel running on port 8100. From day-09 in a second terminal run these commands.

```sh
python api-integration/check.py
cd angular-app
npm ci
npm run build
npm start
```

Open [the inspection dashboard](http://localhost:4200). Choose a facility, enter readings and save. Refresh the detail page and check that the inspection remains. The application uses proxy.json in development and requires no environment variables. Keep /api routed to Laravel when serving a built copy.

## API and screenshots
GET /api/facilities, /api/facilities/{id}, /api/inspectors and /api/inspections?facility_id={id} load data. POST /api/inspections saves a form. The [API README](../day-08/README.md) has the full payload.

![Inspection overview](dashboard.png)
![Inspection form](inspection.png)

## Challenge and improvement
Adding a backdated record can put history out of sequence. After each successful write the client sorts by date and descending ID, matching the API. Add offline drafts for future field use.
