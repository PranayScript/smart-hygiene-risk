export function errors(err, req, res, next) {
  if (res.headersSent) return next(err);
  const status = err.status || 500;
  res
    .status(status)
    .json({ error: status >= 500 ? "Unable to process request" : err.message });
}
