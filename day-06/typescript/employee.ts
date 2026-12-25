export interface Employee {
  id: number;
  name: string;
  department: string;
  salary: number;
}
export type Draft = Omit<Employee, "id">;
export type Sort = "name" | "salary";
export function summarize(rows: Employee[]) {
  return {
    count: rows.length,
    average: rows.length
      ? Math.round(rows.reduce((s, x) => s + x.salary, 0) / rows.length)
      : 0,
    departments: [...new Set(rows.map((r) => r.department))].sort(),
  };
}
export async function api<T>(
  method = "GET",
  id?: number,
  data?: Draft,
): Promise<T> {
  const res = await fetch("/api/employees" + (id ? "/" + id : ""), {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (res.status === 204) return undefined as T;
  const value = await res.json();
  if (!res.ok) throw new Error(value.error || "Employee request failed");
  return value;
}
