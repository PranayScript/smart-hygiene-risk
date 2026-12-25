CREATE TABLE users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(100) NOT NULL, email VARCHAR(150) UNIQUE NOT NULL
);
CREATE TABLE departments (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, name VARCHAR(80) UNIQUE NOT NULL
);
CREATE TABLE employees (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id BIGINT UNIQUE NOT NULL REFERENCES users(id),
  department_id BIGINT NOT NULL REFERENCES departments(id),
  salary NUMERIC(12,2) NOT NULL CHECK(salary >= 0)
);
CREATE TABLE facilities (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE, location VARCHAR(100) NOT NULL,
  status VARCHAR(20) NOT NULL CHECK(status IN ('Active','Maintenance'))
);
CREATE TABLE inspections (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  facility_id BIGINT NOT NULL REFERENCES facilities(id) ON DELETE RESTRICT,
  user_id BIGINT NOT NULL REFERENCES users(id),
  inspection_date DATE NOT NULL,
  cleanliness_score SMALLINT NOT NULL CHECK(cleanliness_score BETWEEN 0 AND 10),
  odor_score SMALLINT NOT NULL CHECK(odor_score BETWEEN 0 AND 10),
  waste_level SMALLINT NOT NULL CHECK(waste_level BETWEEN 0 AND 100),
  notes VARCHAR(500)
);
CREATE TABLE complaints (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  facility_id BIGINT NOT NULL REFERENCES facilities(id) ON DELETE RESTRICT,
  user_id BIGINT NOT NULL REFERENCES users(id),
  description VARCHAR(500) NOT NULL, status VARCHAR(20) NOT NULL CHECK(status IN ('Open','Closed'))
);
CREATE INDEX employees_department ON employees(department_id);
CREATE INDEX inspections_latest ON inspections(facility_id,inspection_date DESC,id DESC);
CREATE INDEX complaints_facility ON complaints(facility_id,status);
