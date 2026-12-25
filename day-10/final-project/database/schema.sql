PRAGMA foreign_keys = ON;
DROP TABLE IF EXISTS inspections;
DROP TABLE IF EXISTS facilities;
CREATE TABLE facilities (
  facility_id TEXT PRIMARY KEY, name TEXT NOT NULL, location TEXT NOT NULL, type TEXT NOT NULL
);
CREATE TABLE inspections (
  facility_id TEXT NOT NULL REFERENCES facilities(facility_id),
  inspection_date TEXT NOT NULL,
  cleanliness_score REAL NOT NULL CHECK(cleanliness_score BETWEEN 0 AND 10),
  odor_score REAL NOT NULL CHECK(odor_score BETWEEN 0 AND 10),
  waste_level REAL NOT NULL CHECK(waste_level BETWEEN 0 AND 100),
  complaints INTEGER NOT NULL CHECK(complaints BETWEEN 0 AND 100),
  footfall INTEGER NOT NULL CHECK(footfall BETWEEN 0 AND 10000),
  hours_since_cleaning REAL NOT NULL CHECK(hours_since_cleaning BETWEEN 0 AND 168),
  PRIMARY KEY(facility_id, inspection_date)
);
