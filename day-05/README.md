# Day 05 • JavaScript employee dashboard

## Overview and problem
Browse, search, filter by department, sort by salary or name, see details and add, edit or delete employees from a browser. A reusable JavaScript module implements Fetch requests and list operations. The HTML page uses DOM text nodes for employee data.

## Stack and architecture
ES modules and the shared [Day 07 Express API](../day-07/README.md). Express serves the frontend and uses one SQLite employees table. GET and POST use /api/employees. GET, PUT and DELETE for one employee use /api/employees/{id}. Writes accept name, department and a nonnegative whole-rupee salary.

## Installation and execution
Use Node.js 24 with npm and keep the sibling folders together. From day-05 run these commands.

```sh
cd ../day-07/node-api
npm ci
npm start
```

Open [the dashboard](http://127.0.0.1:4100). No environment file is needed. PORT and DB_FILE have defaults documented in Day 07.

![Employee dashboard](dashboard.png)

## Challenge and improvement
Edits can introduce departments. Reloading the choices after each write keeps filters consistent. Add pagination for larger directories. To verify, create a sample record, edit its salary, search by name, check Details and delete it.
