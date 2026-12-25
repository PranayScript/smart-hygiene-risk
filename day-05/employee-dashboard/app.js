import { request, departments, select } from "/javascript/api.js";
const $ = (s) => document.querySelector(s),
  dialog = $("dialog"),
  form = $("form");
let rows = [],
  editing;
function render() {
  const filtered = select(
    rows,
    $("#search").value,
    $("#dep").value,
    $("#sort").value,
  );
  $("tbody").replaceChildren();
  for (const r of filtered) {
    const tr = $("tbody").insertRow();
    for (const val of [
      r.name,
      r.department,
      "₹" + r.salary.toLocaleString("en-IN"),
    ])
      tr.insertCell().textContent = val;
    const actions = tr.insertCell();
    for (const name of ["Details", "Edit", "Delete"]) {
      const btn = document.createElement("button");
      btn.textContent = name;
      actions.append(btn);
      btn.onclick = async () => {
        try {
          if (name === "Delete") {
            if (confirm("Delete " + r.name + "?")) {
              await request(r.id, "DELETE");
              await load();
            }
          } else open(r, name);
        } catch (e) {
          $("#error").textContent = e.message;
        }
      };
    }
  }
  $("#count").textContent = filtered.length + " matching employees";
}
function open(r, action) {
  editing = r?.id;
  $("#feedback").textContent = "";
  $("h2").textContent = action + " employee";
  $("#details").textContent =
    action === "Details"
      ? [r.name, r.department, "₹" + r.salary, "ID " + r.id].join(" · ")
      : "";
  form.style.display = action === "Details" ? "none" : "flex";
  for (const field of ["name", "department", "salary"])
    form.elements.namedItem(field).value = r?.[field] ?? "";
  dialog.showModal();
}
async function load() {
  try {
    rows = await request();
    $("#error").textContent = "";
    const current = $("#dep").value;
    $("#dep").replaceChildren(
      new Option("All departments", ""),
      ...departments(rows).map((d) => new Option(d, d)),
    );
    if (departments(rows).includes(current)) $("#dep").value = current;
    render();
  } catch (e) {
    $("#error").textContent = e.message;
  }
}
form.onsubmit = async (e) => {
  e.preventDefault();
  const values = Object.fromEntries(new FormData(form));
  values.salary = Number(values.salary);
  try {
    await request(editing, editing ? "PUT" : "POST", values);
    dialog.close();
    await load();
  } catch (e) {
    $("#feedback").textContent = e.message;
  }
};
$("#close").onclick = () => dialog.close();
$("#new").onclick = () => open(null, "Add");
$("#search").oninput = $("#dep").onchange = $("#sort").onchange = render;
load();
