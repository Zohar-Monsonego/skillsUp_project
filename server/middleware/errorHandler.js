// Owner: Dev A (א)
// Every error goes back to the client in the same shape: { message }
// In a controller: const err = new Error('Wrong password'); err.status = 401; throw err;
// Express 5 also catches errors thrown inside async controllers.

export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Express recognises an error handler by its four parameters, so keep `next`.
export function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ message: status >= 500 ? 'Something went wrong' : err.message });
}
