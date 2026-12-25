import { registry } from "./services/registry.js";
import { createApp } from "./app.js";
const port = Number(process.env.PORT || 4100);
createApp(registry()).listen(port, "127.0.0.1", () =>
  console.log("Employee app at http://127.0.0.1:" + port),
);
