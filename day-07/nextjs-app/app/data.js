import { notFound } from "next/navigation";
export async function employees(id) {
  if (id && !/^[1-9]\d*$/.test(id)) notFound();
  const response = await fetch(
    (process.env.EMPLOYEE_API_URL || "http://127.0.0.1:4100") +
      "/api/employees" +
      (id ? "/" + id : ""),
    { cache: "no-store" },
  );
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error("Unable to load employees");
  return response.json();
}
