// Owner: Dev A (א)

import { Outlet } from 'react-router';

// TODO day 2: not logged in -> "/", wrong role -> that user's own home page.
// Until then every page is open, so that the whole team can see its own pages.
export default function RequireRole({ role }) {
  return <Outlet />;
}
