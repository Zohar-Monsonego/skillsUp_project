// Owner: Dev A (א)

import jwt from 'jsonwebtoken';

// Google only proves who the user is at sign-in. After that the server issues
// its own JWT with the payload { id, role }, and every protected route checks it here.

// Reads "Authorization: Bearer <token>", verifies it with JWT_SECRET
// and sets req.user = { id, role }. Missing or invalid token -> 401.
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Please log in' });
  }

  try {
    const { id, role } = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id, role };
    next();
  } catch (err) {
    // errorHandler turns TokenExpiredError / JsonWebTokenError into a 401
    next(err);
  }
}

// Use after requireAuth. The wrong role -> 403.
// Usage: router.get('/', requireAuth, requireRole(ROLES.TEACHER), controller)
export function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ message: 'You do not have permission to do this' });
    }
    next();
  };
}
