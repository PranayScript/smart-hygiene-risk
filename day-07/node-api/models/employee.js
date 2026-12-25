import { problem } from "../utils/problem.js";
export function employee(body) {
  const { name, department, salary } = body || {};
  if (
    [name, department].some(
      (v) => typeof v !== "string" || !v.trim() || v.length > 80,
    )
  )
    throw problem(422, "Name and department must have 1–80 characters.");
  if (!Number.isSafeInteger(salary) || salary < 0 || salary > 100000000)
    throw problem(
      422,
      "Use a whole monthly salary in rupees between 0 and 100000000.",
    );
  return { name: name.trim(), department: department.trim(), salary };
}
