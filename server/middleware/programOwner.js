// Owner: Dev B (ב)
// Also used by Dev C in analytics.routes.js.

// TODO day 2: load the program by req.params.id.
// Not found -> 404. program.teacher is not req.user.id -> 403.
// Otherwise set req.program = program and call next().
export function programOwner(req, res, next) {
  res.status(501).json({ message: 'TODO (Dev B): programOwner' });
}
