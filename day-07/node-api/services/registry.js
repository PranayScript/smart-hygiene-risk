import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { problem } from "../utils/problem.js";
export function registry(
  path = process.env.DB_FILE ||
    fileURLToPath(new URL("../employees.sqlite", import.meta.url)),
) {
  const db = new DatabaseSync(path);
  if (
    !db
      .prepare(
        "SELECT name FROM sqlite_master WHERE type='table' AND name='employees'",
      )
      .get()
  ) {
    db.exec(`BEGIN;
 CREATE TABLE employees(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT NOT NULL,department TEXT NOT NULL,salary INTEGER NOT NULL CHECK(salary>=0));
 INSERT INTO employees(name,department,salary) VALUES ('Asha Joshi','Operations',42500),('Kiran Mehta','Engineering',65000),('Riya Rao','Finance',53000),('Rahul Nair','Engineering',59500),('Priya Singh','Operations',51000);
 COMMIT;`);
  }
  const get = (id) => {
    if (!/^[1-9]\d*$/.test(String(id))) throw problem(400, "Invalid ID");
    const row = db.prepare("SELECT * FROM employees WHERE id=?").get(id);
    if (!row) throw problem(404, "Employee not found");
    return row;
  };
  return {
    get,
    list: () => db.prepare("SELECT * FROM employees ORDER BY id").all(),
    add: ({ name, department, salary }) =>
      get(
        db
          .prepare(
            "INSERT INTO employees(name,department,salary) VALUES(?,?,?)",
          )
          .run(name, department, salary).lastInsertRowid,
      ),
    update: (id, { name, department, salary }) => {
      get(id);
      db.prepare(
        "UPDATE employees SET name=?,department=?,salary=? WHERE id=?",
      ).run(name, department, salary, id);
      return get(id);
    },
    remove: (id) => {
      get(id);
      db.prepare("DELETE FROM employees WHERE id=?").run(id);
    },
    close: () => db.close(),
  };
}
