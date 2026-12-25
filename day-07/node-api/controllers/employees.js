import { employee } from "../models/employee.js";
export const handlers = (store) => ({
  list: (req, res) => res.json(store.list()),
  detail: (req, res) => res.json(store.get(req.params.id)),
  add: (req, res) => res.status(201).json(store.add(employee(req.body))),
  update: (req, res) =>
    res.json(store.update(req.params.id, employee(req.body))),
  remove: (req, res) => {
    store.remove(req.params.id);
    res.status(204).end();
  },
});
