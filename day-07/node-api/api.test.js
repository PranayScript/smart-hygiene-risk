import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { registry } from "./services/registry.js";
import { createApp } from "./app.js";
test("employee CRUD, validation and missing records", async () => {
  const store = registry(":memory:"),
    server = createApp(store).listen(0, "127.0.0.1");
  await once(server, "listening");
  const call = (path = "", method = "GET", body) =>
    fetch(
      "http://127.0.0.1:" + server.address().port + "/api/employees" + path,
      {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
    );
  try {
    const item = { name: "Uma", department: "Finance", salary: 45000 };
    assert.equal((await (await call()).json()).length, 5);
    assert.equal((await call("", "POST", {})).status, 422);
    const { id } = await (await call("", "POST", item)).json();
    assert.equal((await (await call("/" + id)).json()).name, item.name);
    assert.equal(
      (await (await call("/" + id, "PUT", { ...item, salary: 50000 })).json())
        .salary,
      50000,
    );
    assert.equal((await call("/" + id, "DELETE")).status, 204);
    assert.equal((await call("/" + id)).status, 404);
  } finally {
    server.close();
    store.close();
  }
});
