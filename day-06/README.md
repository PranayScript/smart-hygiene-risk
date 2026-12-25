# Day 06 • React employee dashboard

## Overview and problem
Convert the employee directory to TypeScript and React. The dashboard shows employee count, mean monthly salary and departments. Users can browse, search, filter, sort, view details and perform all three write operations.

## Stack and architecture
React, TypeScript, Vite and Fetch. The typed client and summary function are in typescript/employee.ts. A custom hook manages loading, failures and refreshes. Summary and Editor are reusable components. The Vite proxy forwards /api to the [Day 07 service](../day-07/README.md). Its employees table stores id, name, department and salary. GET and POST use /api/employees. GET, PUT and DELETE for an individual use /api/employees/{id}.

## Installation and execution
Install Node.js 24. In one terminal start the Day 07 API on port 4100. In another terminal run these commands from day-06. The frontend requires no environment variables.

```sh
cd react-app
npm ci
npm run build
npm run dev
```

Open [the React app](http://localhost:5173). Add a sample employee, change the salary and confirm the mean changes. Delete the record after testing.

![React directory](dashboard.png)

## Challenge and improvement
A deleted employee may still be visible in a detail panel. Successful writes close that panel and refresh the list. Add component-level tests for interruptions during a write.
