import express from "express";
import { fileURLToPath } from "node:url";
import { routes } from "./routes/employees.js";
import { errors } from "./middleware/errors.js";
export function createApp(store) {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "10kb" }));
  app.use("/api/employees", routes(store));
  app.use(
    express.static(
      fileURLToPath(
        new URL("../../day-05/employee-dashboard/", import.meta.url),
      ),
    ),
  );
  app.use(
    "/javascript",
    express.static(
      fileURLToPath(new URL("../../day-05/javascript/", import.meta.url)),
    ),
  );
  app.use(errors);
  return app;
}
