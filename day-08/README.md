# Day 08 • PostgreSQL and Laravel inspection API

## Overview and problem
Link employees to departments and inspectors to facilities, expose CRUD operations and keep inspection history intact when a facility has linked records. Use this educational service on localhost with fictional data.

## Stack and architecture
PHP 8.4, Laravel 12, Eloquent, Composer 2 and PostgreSQL. The public entry point boots Laravel, API middleware dispatches a route to RegistryController, models define rules and relationships, and PostgreSQL enforces foreign keys. The migration loads [the schema](database/schema.sql) in a transaction and loads demonstration rows in local or testing environments.

## Database design
A user can have one employee record in a department. Each inspection or complaint belongs to one facility and one user. Indexes support department lookups, status counts and recent inspections. [Six SQL reports](sql/reports.sql) cover department membership, average salaries, highest pay including ties, poor latest scores, complaints and inspection history.

## Installation and execution
Install PostgreSQL and PHP with pdo_pgsql, mbstring, XML, OpenSSL, ctype, tokenizer, DOM, fileinfo, curl and zip. Install Composer. Use a new empty database named inspect. The first command runs in a terminal with PostgreSQL tools on PATH. Alternatively create the database in pgAdmin. Start from day-08 in PowerShell.

```powershell
createdb -U postgres inspect
cd laravel-api
composer install
Copy-Item .env.example .env
notepad .env
```

Set DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME and DB_PASSWORD to your local PostgreSQL values. Keep APP_ENV=local for the sample rows and DB_CONNECTION=pgsql. Save and close. On Linux or macOS use `cp .env.example .env` and your text editor.

```sh
php artisan key:generate
php artisan migrate
php -S 127.0.0.1:8100 -t public public/index.php
```

Open [facilities](http://127.0.0.1:8100/api/facilities). In another terminal from day-08 run `python ../day-09/api-integration/check.py` for CRUD tests against the local demo database. The test removes its own temporary rows. Run `psql -U postgres -d inspect -f sql/reports.sql` to see the reports.

## API
For each resource below, GET the collection or POST a record at /api/{resource}. Append /{id} to GET one, PUT all editable fields, or DELETE. Send JSON with an Accept header of application/json. GET /api/inspectors lists IDs and names. Inspections and complaints can filter on ?facility_id=1.

| Resource | Sample request body |
|---|---|
| facilities | `{"name":"East Hall","location":"East","status":"Active"}` |
| inspections | `{"facility_id":1,"user_id":1,"inspection_date":"2026-01-10","cleanliness_score":7,"odor_score":3,"waste_level":38,"notes":"Checked"}` |
| complaints | `{"facility_id":1,"user_id":1,"description":"Bin full","status":"Open"}` |

## Challenge and improvement
Database restrictions can report different conflict codes. The controller maps both supported foreign key restriction codes to HTTP 409. Invalid input returns 422. Add authentication and role policies before exposing this service. The [Angular client](../day-09/README.md) demonstrates the API.
