import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  api,
  summarize,
  type Employee,
  type Draft,
  type Sort,
} from "../typescript/employee";
import "./style.css";

const money = (v: number) => "₹" + v.toLocaleString("en-IN");
function useEmployees() {
  const [rows, setRows] = useState<Employee[]>([]),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(true);
  async function run(job?: () => Promise<unknown>) {
    setError("");
    setBusy(true);
    try {
      if (job) await job();
      setRows(await api<Employee[]>());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load employees");
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void run();
  }, []);
  return { rows, error, busy, run };
}
function Summary({ rows }: { rows: Employee[] }) {
  const { count, average, departments } = summarize(rows);
  return (
    <div className="stats">
      <article>
        Total employees<b>{count}</b>
      </article>
      <article>
        Average salary<b>{money(average)}</b>
      </article>
      <article>
        Departments<b>{departments.length}</b>
        <small>{departments.join(", ")}</small>
      </article>
    </div>
  );
}
function Editor({
  value,
  save,
  close,
  busy,
}: {
  value: Employee | null;
  save: (draft: Draft) => void;
  close: () => void;
  busy: boolean;
}) {
  return (
    <section>
      <h2>{value ? "Edit" : "Add"} employee</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const d = new FormData(e.currentTarget);
          save({
            name: String(d.get("name")).trim(),
            department: String(d.get("department")).trim(),
            salary: Number(d.get("salary")),
          });
        }}
      >
        <label>
          Name
          <input
            name="name"
            required
            maxLength={80}
            pattern=".*\S.*"
            defaultValue={value?.name}
          />
        </label>
        <label>
          Department
          <input
            name="department"
            pattern=".*\S.*"
            required
            maxLength={80}
            defaultValue={value?.department}
          />
        </label>
        <label>
          Salary (₹)
          <input
            name="salary"
            type="number"
            required
            min={0}
            max={100000000}
            defaultValue={value?.salary}
          />
        </label>
        <button disabled={busy} className="primary">
          Save
        </button>
        <button type="button" onClick={close}>
          Cancel
        </button>
      </form>
    </section>
  );
}
function App() {
  const { rows, error, busy, run } = useEmployees();
  const [query, search] = useState(""),
    [dept, filter] = useState(""),
    [sort, order] = useState<Sort>("name");
  const [edit, setEdit] = useState<Employee | null | undefined>(),
    [detail, show] = useState<Employee>();
  const departments = summarize(rows).departments;
  const group = departments.includes(dept) ? dept : "";
  const results = rows
    .filter(
      (r) =>
        (!group || r.department === group) &&
        r.name.toLowerCase().includes(query.toLowerCase()),
    )
    .sort((a, b) =>
      sort === "name" ? a.name.localeCompare(b.name) : b.salary - a.salary,
    );
  function save(d: Draft) {
    void run(async () => {
      await api(edit ? "PUT" : "POST", edit?.id, d);
      setEdit(undefined);
      show(undefined);
      filter("");
      search("");
    });
  }
  return (
    <>
      <h1>Employee dashboard</h1>
      <p>Day 06 · React and TypeScript</p>
      <Summary rows={rows} />
      {error && (
        <p role="alert">
          {error} <button onClick={() => run()}>Retry</button>
        </p>
      )}
      {detail && (
        <section>
          <h2>{detail.name}</h2>
          <p>
            Employee {detail.id} · {detail.department} · {money(detail.salary)}{" "}
            per month
          </p>
          <button onClick={() => show(undefined)}>Close</button>
        </section>
      )}
      {edit !== undefined && (
        <Editor
          key={edit?.id ?? 0}
          busy={busy}
          value={edit}
          save={save}
          close={() => setEdit(undefined)}
        />
      )}
      <main>
        <div className="row">
          <input
            aria-label="Search"
            placeholder="Search employees"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <select
            aria-label="Department"
            value={group}
            onChange={(e) => filter(e.target.value)}
          >
            <option value="">All departments</option>
            {departments.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
          <select
            aria-label="Sort"
            value={sort}
            onChange={(e) => order(e.target.value as Sort)}
          >
            <option value="name">Name A–Z</option>
            <option value="salary">Highest salary</option>
          </select>
          <button
            className="primary right"
            onClick={() => {
              setEdit(null);
              show(undefined);
            }}
          >
            Add employee
          </button>
        </div>
        {busy ? (
          <p>Loading…</p>
        ) : (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Monthly salary</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r.id}>
                    <td>{r.name}</td>
                    <td>{r.department}</td>
                    <td>{money(r.salary)}</td>
                    <td>
                      <button
                        onClick={() => {
                          show(r);
                          setEdit(undefined);
                        }}
                      >
                        Details
                      </button>
                      <button
                        onClick={() => {
                          setEdit(r);
                          show(undefined);
                        }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          if (confirm("Delete " + r.name + "?"))
                            void run(async () => {
                              await api("DELETE", r.id);
                              show(undefined);
                              setEdit(undefined);
                            });
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!results.length && <p>No matching employees.</p>}
          </div>
        )}
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
