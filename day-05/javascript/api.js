export async function request(id = "", method = "GET", body) {
  const response = await fetch("/api/employees" + (id ? "/" + id : ""), {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (response.status === 204) return;
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}
export const departments = (rows) =>
  [...new Set(rows.map((r) => r.department))].sort();
export function select(rows, search, department, sort) {
  return rows
    .filter(
      (x) =>
        x.name.toLowerCase().includes(search.toLowerCase()) &&
        (!department || x.department === department),
    )
    .sort((a, b) =>
      sort === "salary" ? b.salary - a.salary : a.name.localeCompare(b.name),
    );
}
