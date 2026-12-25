INSERT INTO users(name,email) VALUES ('Asha Joshi','asha@example.test'),('Kiran Mehta','kiran@example.test'),('Mina Rao','mina@example.test');
INSERT INTO departments(name) VALUES ('Operations'),('Engineering');
INSERT INTO employees(user_id,department_id,salary) VALUES (1,1,40000),(2,2,60000),(3,1,55000);
INSERT INTO facilities(name,location,status) VALUES
('Lakeview Market','East','Active'),('Hillcrest Park','West','Maintenance'),('Central Library','Central','Active'),('Riverside Hall','North','Active');
INSERT INTO inspections(facility_id,user_id,inspection_date,cleanliness_score,odor_score,waste_level,notes) VALUES
(1,1,current_date-2,6,3,50,'Check waste bins'),(1,3,current_date-1,8,2,28,'Bins emptied'),(2,1,current_date-1,3,7,92,'Cleaning required'),(3,1,current_date,9,1,15,'Routine visit');
INSERT INTO complaints(facility_id,user_id,description,status) VALUES (2,2,'Overflowing bins','Open'),(1,3,'Replace damaged bin','Closed');
