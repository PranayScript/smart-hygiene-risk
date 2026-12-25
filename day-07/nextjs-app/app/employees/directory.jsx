"use client";
import { useState } from "react";
import Link from "next/link";
export default function Directory({ rows }) {
  const [q, search] = useState(""),
    [dep, filter] = useState(""),
    [sort, order] = useState("name");
  const groups = [...new Set(rows.map((r) => r.department))];
  const list = rows
    .filter(
      (x) =>
        x.name.toLowerCase().includes(q.toLowerCase()) &&
        (!dep || dep === x.department),
    )
    .sort((a, b) =>
      sort === "name" ? a.name.localeCompare(b.name) : b.salary - a.salary,
    );
  return (
    <>
      <h1>Employees</h1>
      <div className="stats">
        <article>
          Headcount<b>{rows.length}</b>
        </article>
        <article>
          Average salary
          <b>
            ₹
            {Math.round(
              rows.reduce((s, r) => s + r.salary, 0) / (rows.length || 1),
            ).toLocaleString("en-IN")}
          </b>
        </article>
        <article>
          Departments<b>{groups.length}</b>
        </article>
      </div>
      <main>
        <div className="row">
          <input
            aria-label="Search"
            placeholder="Search employees"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
          <select
            aria-label="Department"
            onChange={(e) => filter(e.target.value)}
          >
            <option value="">All departments</option>
            {groups.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
          <select aria-label="Sort" onChange={(e) => order(e.target.value)}>
            <option value="name">Name A–Z</option>
            <option value="salary">Highest salary</option>
          </select>
          <Link className="btn right" href="/employees/create">
            Add employee
          </Link>
        </div>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Department</th>
                <th>Monthly salary</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id}>
                  <td>{r.name}</td>
                  <td>{r.department}</td>
                  <td>₹{r.salary.toLocaleString("en-IN")}</td>
                  <td>
                    <Link href={"/employees/" + r.id}>Details and edit →</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!list.length && <p>No matching employees.</p>}
        </div>
      </main>
    </>
  );
}
