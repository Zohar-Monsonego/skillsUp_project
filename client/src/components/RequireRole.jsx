// Owner: Dev A (א)

import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';
import { HOME_BY_ROLE, PATHS } from '../constants.js';

// Not logged in -> "/". Wrong role -> that user's own home page.
// This also blocks typing the address of another role's page.
export default function RequireRole({ role }) {
  const { user, loading } = useAuth();

  if (loading) return <p className="page muted">Loading...</p>;
  if (!user) return <Navigate to={PATHS.auth} replace />;
  if (user.role !== role) return <Navigate to={HOME_BY_ROLE[user.role]} replace />;

  return <Outlet />;
}
