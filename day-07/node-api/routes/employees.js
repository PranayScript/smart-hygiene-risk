import { Router } from "express";
import { handlers } from "../controllers/employees.js";
export function routes(store) {
  const router = Router(),
    c = handlers(store);
  router.route("/").get(c.list).post(c.add);
  router.route("/:id").get(c.detail).put(c.update).delete(c.remove);
  return router;
}
