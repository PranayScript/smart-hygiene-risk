"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function Editor({ row }) {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const router = useRouter();
  async function submit(e) {
    if (e) e.preventDefault();
    else if (!confirm("Delete this employee?")) return;
    setBusy(true);
    setError("");
    const body = e
      ? Object.fromEntries(new FormData(e.currentTarget))
      : undefined;
    if (body) body.salary = Number(body.salary);
    try {
      const res = await fetch("/api/employees" + (row ? "/" + row.id : ""), {
        method: !body ? "DELETE" : row ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      router.replace("/employees");
      router.refresh();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }
  return (
    <main>
      <h1>{row ? row.name : "Add employee"}</h1>
      {row && (
        <p>
          Employee {row.id} · {row.department} · ₹{row.salary} per month
        </p>
      )}
      <form onSubmit={submit}>
        <label>
          Name
          <input name="name" defaultValue={row?.name} required maxLength={80} />
        </label>
        <label>
          Department
          <input
            name="department"
            defaultValue={row?.department}
            required
            maxLength={80}
          />
        </label>
        <label>
          Salary (₹)
          <input
            name="salary"
            defaultValue={row?.salary}
            type="number"
            required
            min="0"
            max="100000000"
          />
        </label>
        <button disabled={busy} className="primary">
          Save
        </button>
        {row && (
          <button disabled={busy} type="button" onClick={() => submit()}>
            Delete
          </button>
        )}
      </form>
      <p role="alert">{error}</p>
    </main>
  );
}
