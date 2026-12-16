// Owner: Dev A (א)

// TODO day 2, by 14:00:
// 1. Read the token from the "Authorization: Bearer <token>" header.
// 2. Verify it with JWT_SECRET. Missing or invalid -> 401.
// 3. Set req.user = { id, role } and call next().
export function requireAuth(req, res, next) {
  res.status(501).json({ message: 'TODO (Dev A): requireAuth' });
}

// TODO: if req.user.role is not `role` -> 403, otherwise next().
// Usage: router.get('/', requireAuth, requireRole(ROLES.TEACHER), controller)
export function requireRole(role) {
  return (req, res, next) => {
    res.status(501).json({ message: `TODO (Dev A): requireRole('${role}')` });
  };
}
