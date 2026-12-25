"use strict";
const $ = (s) => document.querySelector(s);
const icons = {
  overview: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  facilities: "M3 21h18M5 21V4q0-1 1-1h9v18M15 9h4v12M8 7h3M8 11h3M8 15h3",
  history: "M3 11a9 9 0 1 1 2 7M3 4v7h6M12 7v5l3 2",
  model: "M4 20h16M6 16v-5m6 5V4m6 12V8",
  calendar:
    "M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18",
  warning:
    "M10.4 4a1.8 1.8 0 0 1 3.2 0l8 14q1 2-1.5 2H3.9q-2.5 0-1.5-2z M12 9v4m0 3v.3",
  check: "M12 2 21 6v5q0 7-9 11Q3 18 3 11V6z M8 12l3 3 5-6",
  pulse: "M2 12h5l3-8 4 16 3-8h5",
  plus: "M5 12h14M12 5v14",
  right: "M9 6l6 6-6 6",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  close: "M6 6l12 12M18 6 6 18",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  code: "m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18",
  park: "M12 2 5 10h3l-5 7h18l-5-7h3zM12 17v5",
  health: "M4 4h16v16H4z M12 8v8m-4-4h8",
  sports: "M3 9v6m3-9v12m12-12v12m3-9v6M6 12h12",
  book: "M12 6Q7 2 2 4v15q5-2 10 2 5-4 10-2V4Q17 2 12 6v15",
  market: "M3 10l2-6h14l2 6q-2 4-6 1-3 3-6 0-4 3-6-1M5 13v7h14v-7M10 20v-5h4v5",
  bus: "M4 17V6q0-3 3-3h10q3 0 3 3v11q0 2-2 2H6q-2 0-2-2M4 12h16M7 15h1m8 0h1M7 19v2m10-2v2",
};
const icon = (k) =>
  `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`;
const esc = (v) =>
  String(v).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const dateLabel = (s, year = false) =>
  new Date(s + "T12:00:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    ...(year ? { year: "numeric" } : {}),
  });
const fields = [
  ["cleanliness_score", "Cleanliness", "0–10 · 10 is clean", 10, 7.5],
  ["odor_score", "Odour", "0–10 · 10 is strong", 10, 3],
  ["waste_level", "Waste level", "0–100%", 100, 45],
  ["complaints", "Complaints", "0–100 per day", 100, 2],
  ["footfall", "Footfall", "0–10,000 per day", 10000, 390],
  ["hours_since_cleaning", "Since cleaning", "0–168 hours", 168, 7],
];
const nav = {
  overview: "Overview",
  facilities: "Facilities",
  history: "History",
  model: "Model",
};
const bands = ["Low", "Moderate", "High"];
const badge = (r) => `<span class="risk ${r}"><i class="dot"></i>${r}</span>`;
const heading = (name, desc, extra = "") =>
  `<div class="title"><div><h1>${name}</h1><p>${desc}</p></div>${extra}</div>`;
const key = "sitesense-v1";
let data,
  report,
  latest,
  page,
  range = 14,
  selection = [],
  memory = [],
  storageOk = true;
try {
  memory = JSON.parse(localStorage.getItem(key) || "[]")
    .filter(
      (r) =>
        r && r.inputs && bands.includes(r.risk) && Number.isFinite(r.score),
    )
    .slice(0, 100);
} catch {
  storageOk = false;
}
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(memory));
    storageOk = true;
  } catch {
    storageOk = false;
  }
}
async function api(path, body) {
  const response = await fetch(
    "/api/" + path,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : {},
  );
  if (!response.ok)
    throw new Error(
      response.status === 422
        ? "Check the ranges and enter whole numbers for complaints and footfall."
        : "The request failed. Check your connection and try again.",
    );
  return response.json();
}
function spark(k, color) {
  const vals = data.series.slice(-14).map((d) => d[k]),
    min = Math.min(...vals),
    max = Math.max(...vals);
  const p = vals.map((v, i) => [
    (i * 100) / (vals.length - 1),
    32 - (27 * (v - min)) / (max - min || 1),
  ]);
  const line = curve(p);
  return `<svg class="mini" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="g-${k}" x1="0" x2="0" y1="0" y2="1"><stop stop-color="${color}" stop-opacity=".2"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs><path d="${line} L100 40H0Z" fill="url(#g-${k})"/><path d="${line}" stroke="${color}" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/></svg>`;
}
function curve(p) {
  return p.reduce((s, [x, y], i) => {
    if (!i) return `M${x},${y}`;
    const [px, py] = p[i - 1],
      m = (px + x) / 2;
    return s + `C${m} ${py} ${m} ${y} ${x} ${y}`;
  }, "");
}
function metric(k, label, symbol, color, value, unit = "", better = -1) {
  const change = +(latest[k] - data.series.at(-8)[k]).toFixed(2);
  const compare = `<strong class="${change * better > 0 ? "down" : change ? "up" : ""}">${change > 0 ? "↑" : change < 0 ? "↓" : "–"} ${Math.abs(change)}${unit}</strong>vs 7 days ago`;
  return `<article class="card metric"><div class="metric-top"><span class="tile" style="--accent:${color};--tint:${color}16">${icon(symbol)}</span>${label}</div><div class="value">${value}</div>${spark(k, color)}<small>${compare}</small></article>`;
}
function distribution() {
  const total = data.facilities.length;
  let offset = 0;
  const segments = bands
    .map((b) => {
      let fraction = (latest[b.toLowerCase()] / total) * 100;
      const mark = `<circle cx="100" cy="100" r="81" pathLength="100" fill="none" stroke="var(--${b.toLowerCase()})" stroke-width="26" stroke-dasharray="${Math.max(fraction - 0.9, 0)} 100" stroke-dashoffset="-${offset}"/>`;
      offset += fraction;
      return mark;
    })
    .join("");
  return `<section class="card"><div class="section-title"><h2>Risk distribution</h2></div><div class="donut-area"><div class="ring"><svg viewBox="0 0 200 200" aria-hidden="true">${segments}</svg><div class="center"><b>${total}</b><small>Facilities</small></div></div><div class="legend">${bands
    .map((b) => {
      const n = latest[b.toLowerCase()];
      return `<a href="#facilities/${b}"><i class="dot" style="--accent:var(--${b.toLowerCase()})"></i>${b} risk <b>${n}</b><small>${((n / total) * 100).toFixed(1)}%</small></a>`;
    })
    .join("")}</div></div></section>`;
}
function drawTrend() {
  const el = $("#trend");
  if (!el) return;
  const rows = data.series.slice(-range),
    w = Math.max(el.clientWidth, 235),
    h = w < 400 ? 172 : 195,
    l = 35,
    r = w - 16,
    b = h - 27;
  const points = rows.map((d, i) => [
    l + (i * (r - l)) / (rows.length - 1),
    b - ((b - 8) * d.average) / 80,
  ]);
  const path = curve(points);
  const labels = new Set(
    Array.from({ length: w < 430 ? 4 : 7 }, (_, i) =>
      Math.round((i * (range - 1)) / (w < 430 ? 3 : 6)),
    ),
  );
  el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Average daily risk percentages over ${range} days"><defs><linearGradient id="under" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#6653f4" stop-opacity=".24"/><stop offset="1" stop-color="#6653f4" stop-opacity=".02"/></linearGradient></defs>
 ${[0, 20, 40, 60, 80]
   .map((val) => {
     const y = b - ((b - 8) * val) / 80;
     return `<path d="M${l} ${y}H${r}" stroke="#e5e7f1" stroke-dasharray="4 4"/><text x="0" y="${y + 4}" font-size="11" fill="#7d879f">${val}%</text>`;
   })
   .join("")}
 <path d="${path} L${r} ${b} H${l}Z" fill="url(#under)"/><path d="${path}" fill="none" stroke="#6250ef" stroke-width="3"/>
 ${points.map(([x, y], i) => `${labels.has(i) ? `<text x="${x}" y="${h - 3}" font-size="11" text-anchor="middle" fill="#7d879f">${dateLabel(rows[i].date)}</text>` : ""}<circle cx="${x}" cy="${y}" r="${range === 30 ? 2.7 : 3.8}" stroke="#6250ef" stroke-width="2" fill="white"/><circle cx="${x}" cy="${y}" r="9" tabindex="0" aria-label="${dateLabel(rows[i].date)} ${rows[i].average}%" fill="transparent" data-pt="${i}"/>`).join("")}</svg><span class="tip" hidden></span>`;
  const tip = el.querySelector(".tip");
  el.querySelectorAll("[data-pt]").forEach((n) => {
    const i = +n.dataset.pt;
    n.onfocus = n.onmouseenter = () => {
      tip.textContent = dateLabel(rows[i].date) + " · " + rows[i].average + "%";
      tip.style.left = Math.min(w - 55, Math.max(55, points[i][0])) + "px";
      tip.style.top = points[i][1] + "px";
      tip.hidden = false;
    };
    n.onblur = n.onmouseleave = () => (tip.hidden = true);
  });
}
function table(rows) {
  if (!rows.length)
    return '<div class="empty"><h3>No matching facilities</h3><p>Try another facility name or risk band.</p><button data-action="reset">Clear filters</button></div>';
  const types = {
    "Transit Hub": "bus",
    "Community Park": "park",
    "Health Centre": "health",
    Market: "market",
    "Public Library": "book",
    "Sports Hall": "sports",
  };
  return `<div class="scroll"><table><thead><tr><th>Facility</th><th>Cleanliness</th><th>Waste level</th><th>Risk score</th><th>Risk level</th><th aria-label="Details"></th></tr></thead><tbody>${rows.map((f) => `<tr><td><button class="facility" data-id="${f.facility_id}"><span class="tile">${icon(types[f.type])}</span><span>${esc(f.name)}<small>${f.facility_id}</small></span></button></td><td>${f.cleanliness_score} / 10</td><td>${f.waste_level}%</td><td><div class="score"><span class="track"><i style="width:${f.score}%;--accent:var(--${f.risk.toLowerCase()})"></i></span>${f.score}%</div></td><td>${badge(f.risk)}</td><td><button class="icon-only" aria-label="View ${esc(f.name)}" data-id="${f.facility_id}">${icon("right")}</button></td></tr>`).join("")}</tbody></table></div>`;
}
function overview() {
  $("#content").innerHTML =
    heading(
      "Hygiene overview",
      "Predicted inspection risk across " +
        data.facilities.length +
        " facilities using synthetic data.",
    ) +
    `<div class="metrics">${metric("average", "Average risk", "pulse", "#6152eb", latest.average + "%", " pp")}${metric("high", "High risk", "warning", "#ef5366", latest.high)}${metric("low", "Low risk", "check", "#0ca88b", latest.low, "", 1)}${metric("cleanliness", "Cleanliness", "facilities", "#3383ef", latest.cleanliness + "<em> / 10</em>", "", 1)}</div>
 <div class="charts"><section class="card"><div class="section-title"><h2>Risk trend</h2><select id="range" aria-label="Trend period">${[7, 14, 30].map((n) => `<option value="${n}" ${range === n ? "selected" : ""}>Last ${n} days</option>`).join("")}</select></div>
 <div class="key"><i class="dot" style="--accent:var(--violet)"></i>Average risk score</div><div class="plot" id="trend"></div></section>${distribution()}</div>
 <section class="card table-card"><div class="section-title"><h2>Priority facilities</h2><a class="link" href="#facilities">View all facilities ${icon("arrow")}</a></div>${table(data.facilities.slice(0, 5))}</section>`;
  $("#range").onchange = (e) => {
    range = +e.target.value;
    drawTrend();
  };
  drawTrend();
}
function facilities(band) {
  $("#content").innerHTML =
    heading(
      "Facilities",
      "Open a site to review its readings or test a new scenario.",
      `<button data-action="export">${icon("download")} Export CSV</button>`,
    ) +
    `
 <div class="filters"><input id="search" placeholder="Search by name or ID" aria-label="Search facilities"><select id="filter" aria-label="Risk level"><option value="">All risk levels</option>${bands.map((b) => `<option ${band === b ? "selected" : ""}>${b}</option>`).join("")}</select><select id="sort" aria-label="Sort"><option value="desc">Highest risk first</option><option value="asc">Lowest risk first</option><option value="name">Name A–Z</option></select></div><section class="card table-card" id="results"></section>`;
  function update() {
    const q = $("#search").value.toLowerCase().trim(),
      level = $("#filter").value,
      sort = $("#sort").value;
    selection = data.facilities
      .filter(
        (f) =>
          (!level || level === f.risk) &&
          (f.name + " " + f.facility_id).toLowerCase().includes(q),
      )
      .sort((a, b) =>
        sort === "name"
          ? a.name.localeCompare(b.name)
          : sort === "asc"
            ? a.score - b.score
            : b.score - a.score,
      );
    $("#results").innerHTML =
      `<div class="section-title"><h2>${selection.length} of ${data.facilities.length} facilities</h2></div>` +
      table(selection);
    $("[data-action=export]").disabled = !selection.length;
  }
  $("#search").oninput = $("#filter").onchange = $("#sort").onchange = update;
  update();
}
function historyPage() {
  $("#content").innerHTML =
    heading(
      "Assessment history",
      storageOk
        ? "Up to 100 predictions are saved in this browser. The demo dataset stays unchanged."
        : "Browser storage unavailable. Changes last only until you refresh.",
      memory.length
        ? '<div class="controls"><button data-action="clear">Clear history</button><button data-action="export">Export CSV</button></div>'
        : "",
    ) +
    '<section class="history card">' +
    (memory.length
      ? memory
          .map(
            (r, i) =>
              `<div class="row"><div><b>${esc(r.name)}</b><small>${esc(new Date(r.time).toLocaleString())}</small></div><div class="controls"><b>${r.score}%</b>${badge(r.risk)}<button data-repeat="${i}">Review</button></div></div>`,
          )
          .join("")
      : '<div class="empty"><h2>No assessments yet</h2><p>Run a prediction to see it here.</p><button data-action="new">New assessment</button></div>') +
    "</section>";
}
function modelPage() {
  const m = report.test[report.selected],
    cm = m.confusion_matrix;
  $("#content").innerHTML =
    heading(
      "Model evaluation",
      "Results on 720 later synthetic inspections. These estimates have not been validated on real sites.",
      `<a class="link" href="/docs" target="_blank" rel="noopener">API reference ↗</a>`,
    ) +
    `<div class="metrics">${["accuracy", "precision", "recall", "f1"].map((k) => `<div class="card"><h3>${k === "f1" ? "F1 score" : k[0].toUpperCase() + k.slice(1)}</h3><div class="value">${(m[k] * 100).toFixed(1)}%</div></div>`).join("")}</div>
 <div class="two"><section class="card"><h2>Model selection</h2><p>Logistic regression had the lower validation Brier score, a measure of probability error. Both models used the same six inputs.</p><div class="scroll"><table><thead><tr><th>Model</th><th>Validation Brier</th><th>Test F1</th></tr></thead><tbody>${Object.keys(
   report.test,
 )
   .map(
     (k) =>
       `<tr><td>${k}</td><td>${report.validation[k].brier.toFixed(3)}</td><td>${report.test[k].f1.toFixed(3)}</td></tr>`,
   )
   .join("")}</tbody></table></div>
 <p>We trained on the first 60 days, selected on the next 15 and tested on the last 15. The same 48 sites appear in each period.</p></section>
 <section class="card"><h2>Confusion matrix</h2><p>At the 50% classification threshold, the model missed ${cm[1][0]} failures and raised ${cm[0][1]} false alarms.</p><div class="scroll"><table><thead><tr><th>Actual outcome</th><th>Predict pass</th><th>Predict fail</th></tr></thead><tbody><tr><td>Pass</td><td>${cm[0][0]}</td><td>${cm[0][1]}</td></tr><tr><td>Fail</td><td>${cm[1][0]}</td><td>${cm[1][1]}</td></tr></tbody></table></div><p>Dashboard bands use the displayed score. Low is below 30%, moderate is 30% to under 65%, and high starts at 65%.</p></section></div>
 <div class="title"><div><h2>Training data insights</h2>${report.findings.map((x) => "<p>" + esc(x) + "</p>").join("")}</div></div><div class="figures">${["cleanliness", "complaints", "waste", "traffic", "trend"].map((k) => `<a class="card" href="/figures/${k}.png" target="_blank" rel="noopener"><img src="/figures/${k}.png" alt="Training data chart for ${k}"></a>`).join("")}</div>`;
}
const dialog = $("dialog");
function openPanel(title, content) {
  $("#panel").innerHTML =
    `<div class="section-title"><h2 id="dialog-title">${esc(title)}</h2><button data-action="close" class="icon-only" aria-label="Close">${icon("close")}</button></div>` +
    content;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function readings(r) {
  return (
    '<div class="fields">' +
    fields
      .map(
        ([k, n]) =>
          `<div class="reading"><small>${n}</small>${esc(r[k])}${k === "waste_level" ? "%" : k === "hours_since_cleaning" ? " h" : k.endsWith("score") ? " / 10" : ""}</div>`,
      )
      .join("") +
    "</div>"
  );
}
let request = 0;
async function details(id) {
  const token = ++request;
  openPanel("Facility details", "Loading readings…");
  try {
    const rows = await api("facilities/" + encodeURIComponent(id));
    if (token !== request || !dialog.open) return;
    const f = rows.at(-1);
    openPanel(
      f.name,
      `<p>${f.facility_id} · ${dateLabel(f.inspection_date, true)}</p><div class="result row"><div><small>Predicted risk</small><div class="value">${f.score}%</div></div>${badge(f.risk)}</div>${readings(f)}<h3>Last 7 inspections</h3>${rows
        .slice(-7)
        .reverse()
        .map(
          (r) =>
            `<div class="row detail-row">${dateLabel(r.inspection_date)}<div class="controls">${r.score}% ${badge(r.risk)}</div></div>`,
        )
        .join(
          "",
        )}<div class="actions"><button id="use" class="primary">Assess this facility</button></div>`,
    );
    $("#use").onclick = () => form(f.facility_id, f);
  } catch (e) {
    if (token === request && dialog.open)
      openPanel("Could not load site", esc(e.message));
  }
}
function form(id = "", values = {}) {
  ++request;
  openPanel(
    "New assessment",
    `<p>Enter inspection readings to estimate the likelihood of a failed audit. Use fictional data only.</p>
 <form id="inspect"><div class="fields"><label class="full">Facility<select id="site"><option value="">Custom scenario</option>${data.facilities
   .slice()
   .sort((a, b) => a.name.localeCompare(b.name))
   .map(
     (f) =>
       `<option value="${f.facility_id}" ${f.facility_id === id ? "selected" : ""}>${esc(f.name)}</option>`,
   )
   .join("")}</select></label>
 ${fields.map(([k, n, h, max, v]) => `<label><span class="field-label">${n}<small>${h}</small></span><input name="${k}" type="number" required min="0" max="${max}" step="${["footfall", "complaints"].includes(k) ? 1 : 0.1}" value="${esc(values[k] ?? v)}"></label>`).join("")}</div>
 <p>Predictions are saved in this browser only. The facility snapshot stays unchanged.</p><p role="alert" class="error" id="err"></p>
 <div class="actions"><button type="button" data-action="close">Cancel</button><button type="submit" class="primary">${icon("pulse")} Predict risk</button></div></form>`,
  );
  $("#site").onchange = (e) => {
    const f = data.facilities.find((r) => r.facility_id === e.target.value);
    fields.forEach(([k, , , , v]) => {
      $("#inspect").elements[k].value = f?.[k] ?? v;
    });
  };
  $("#inspect").onsubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const inputs = Object.fromEntries(
      [...new FormData(form)].map(([k, v]) => [k, Number(v)]),
    );
    const site = $("#site"),
      id = site.value,
      name = site.selectedOptions[0].textContent;
    const b = form.querySelector("[type=submit]"),
      token = ++request;
    b.disabled = true;
    try {
      const result = await api("predict", inputs);
      if (token !== request || !dialog.open) return;
      memory.unshift({
        name,
        id,
        inputs,
        time: new Date().toISOString(),
        ...result,
      });
      memory = memory.slice(0, 100);
      persist();
      if (page === "history") historyPage();
      showResult(memory[0]);
    } catch (err) {
      if (token === request && dialog.open) {
        $("#err").textContent = err.message;
        b.disabled = false;
      }
    }
  };
}
function showResult(r) {
  const note = {
    High: "Prioritise a manual inspection and review the latest cleaning log.",
    Moderate: "Check the readings and schedule a follow-up review.",
    Low: "Keep the regular inspection schedule.",
  };
  openPanel(
    "Assessment result",
    `<p>${esc(r.name)} · ${esc(new Date(r.time).toLocaleString())}</p><div class="result"><div class="row"><div class="value">${r.score}%</div>${badge(r.risk)}</div><p>Estimated chance of a failed inspection</p></div>
 <p>${note[r.risk]} This model uses simulated data.</p><h3 style="margin-top:16px">Top influences</h3>
 ${(Array.isArray(r.drivers) ? r.drivers : [])
   .slice(0, 3)
   .map(
     (d) =>
       `<div class="detail-row row">${esc(fields.find((f) => f[0] === d.field)?.[1])}<strong class="${d.impact > 0 ? "up" : "down"}">${d.impact > 0 ? "Raises" : "Lowers"} risk</strong></div>`,
   )
   .join("")}
 <small>Relative to typical training readings. These associations do not establish causes.</small>${readings(r.inputs)}
 ${storageOk ? "" : '<p class="error">Browser storage unavailable. Export before refreshing.</p>'}<div class="actions"><button id="edit">Change readings</button><button class="primary" data-action="close">Done</button></div>`,
  );
  $("#edit").onclick = () => form(r.id, r.inputs);
}
function download() {
  const rows =
    page === "facilities"
      ? selection
      : memory.map(({ name, time, inputs, score, risk }) => ({
          name,
          time,
          ...inputs,
          score,
          risk,
        }));
  if (!rows.length) return;
  const cols = Object.keys(rows[0]);
  const quote = (v) =>
    '"' +
    String(v)
      .replace(/^[=+@-]/, "'$&")
      .replaceAll('"', '""') +
    '"';
  const text = [
    cols.join(","),
    ...rows.map((row) => cols.map((k) => quote(row[k])).join(",")),
  ].join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([text], { type: "text/csv;charset=utf-8" }),
  );
  link.download = page + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.id) return details(b.dataset.id);
  if (b.dataset.repeat !== undefined)
    return showResult(memory[+b.dataset.repeat]);
  switch (b.dataset.action) {
    case "new":
      form();
      break;
    case "close":
      dialog.close();
      break;
    case "reset":
      location.hash = "facilities";
      facilities();
      break;
    case "export":
      download();
      break;
    case "clear":
      if (confirm("Remove all saved predictions from this browser?")) {
        memory = [];
        persist();
        historyPage();
      }
      break;
    case "retry":
      location.reload();
  }
});
dialog.addEventListener("close", () => request++);
function route() {
  if (dialog.open) dialog.close();
  const [name, band] = location.hash.slice(1).split("/");
  page = Object.hasOwn(nav, name) ? name : "overview";
  $("#page").textContent = nav[page];
  $("nav").innerHTML = Object.entries(nav)
    .map(
      ([k, n]) =>
        `<a href="#${k}" ${page === k ? 'class="active" aria-current="page"' : ""}>${icon(k)}${n}</a>`,
    )
    .join("");
  ({ overview, facilities, history: historyPage, model: modelPage })[page](
    band,
  );
  window.scrollTo(0, 0);
}
async function start() {
  try {
    [data, report] = await Promise.all([api("dashboard"), api("model")]);
    latest = data.series.at(-1);
    $("#date").innerHTML =
      icon("calendar") + dateLabel(latest.date, true) + " · Demo";
    $("#api").innerHTML = icon("code") + "API reference ↗";
    $("#status").textContent = "Model online";
    const b = $("[data-action=new]");
    b.disabled = false;
    b.innerHTML = icon("plus") + "New assessment";
    window.addEventListener("hashchange", route);
    window.addEventListener("resize", drawTrend);
    route();
  } catch (e) {
    $("#status").textContent = "Service unavailable";
    $("#content").innerHTML =
      '<div class="card empty"><h2>Dashboard unavailable</h2><p>Start the API and open the server URL, then try again.</p><button data-action="retry">Try again</button></div>';
  }
}
start();
