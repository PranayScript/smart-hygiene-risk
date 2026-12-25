# Day 07 • Next.js and Express employee system

## Overview and problem
Provide addressable list, detail and create screens with the same employee operations across three frontend implementations. The list has headcount, departments, average salary, search, sorting and filtering.

## Stack and architecture
Node.js 24, Express 5, node:sqlite and Next.js App Router. Next server components fetch current records, client components handle interactive controls and a same-origin rewrite forwards writes to Express. Routes call controllers, validate a model and use parameterised SQL in a service. Error middleware returns JSON. The API binds to loopback and is for local practice.

## Database and endpoints
employees.sqlite starts with five fictional employees. The schema has integer primary key id, required name and department strings of up to 80 characters and whole-rupee monthly salary from 0 to 100000000.

| Method and path | Behaviour |
|---|---|
| GET /api/employees | All employees |
| GET /api/employees/{id} | One employee or 404 |
| POST /api/employees | Create and return 201 |
| PUT /api/employees/{id} | Replace all three editable fields |
| DELETE /api/employees/{id} | Delete and return 204 |

Example JSON for POST or PUT is `{"name":"Tara","department":"IT","salary":44000}`. Invalid fields return 422. Use fictional records only.

## Installation and execution
Install Node.js 24. In terminal one, start from day-07.

```sh
cd node-api
npm ci
npm test
npm start
```

In terminal two, start from day-07 again.

```sh
cd nextjs-app
npm ci
npm run build
npm start
```

Visit [employees](http://127.0.0.1:3000/employees) and [create](http://127.0.0.1:3000/employees/create). Select an employee to open /employees/[id] and edit or delete it. Use `npm run dev` for development.

## Environment and challenges
Both folders have optional .env.example files. Copy them to .env to override defaults. PORT defaults to 4100. DB_FILE defaults to employees.sqlite in node-api. EMPLOYEE_API_URL defaults to http://127.0.0.1:4100. Rebuild Next after changing the API origin. The shared Day 06 Vite proxy assumes port 4100.

![Next employee directory](dashboard.png)

A cached list could show stale pay data. Dynamic fetches and router refreshes keep writes visible. Add authenticated access, roles and an audit log before handling private employee data.
