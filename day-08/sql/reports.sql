-- Employees in Operations
SELECT u.name, d.name AS department, e.salary FROM employees e
JOIN users u ON e.user_id=u.id JOIN departments d ON d.id=e.department_id
WHERE d.name='Operations' ORDER BY u.name;
-- Mean salary by department
SELECT d.name, ROUND(AVG(e.salary),2) AS average_salary
FROM departments d JOIN employees e ON d.id=e.department_id
GROUP BY d.id HAVING COUNT(*)>0;
-- All highest earners including ties
SELECT u.name, e.salary FROM employees e JOIN users u ON u.id=e.user_id
WHERE e.salary=(SELECT MAX(salary) FROM employees);
-- Facilities with a latest cleanliness score below five
SELECT f.name, latest.cleanliness_score FROM facilities f
JOIN LATERAL (SELECT cleanliness_score FROM inspections WHERE facility_id=f.id
ORDER BY inspection_date DESC,id DESC LIMIT 1) latest ON TRUE
WHERE latest.cleanliness_score<5;
-- Count complaints including sites with no complaints
SELECT f.name,COUNT(c.id) AS complaints FROM facilities f
LEFT JOIN complaints c ON c.facility_id=f.id GROUP BY f.id ORDER BY complaints DESC;
-- Inspection history for the first facility
SELECT f.name,u.name AS inspector,i.* FROM inspections i JOIN users u ON i.user_id=u.id
JOIN facilities f ON f.id=i.facility_id WHERE f.id=1 ORDER BY i.inspection_date DESC,i.id DESC;
