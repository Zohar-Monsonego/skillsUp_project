// Owner: Dev A (א)

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { googleLogout } from '@react-oauth/google';
import { getMe } from '../api/auth.api.js';
import { LOGOUT_EVENT } from '../api/client.js';
import { PATHS, QUERY_KEYS, TOKEN_KEY } from '../constants.js';

const AuthContext = createContext(null);

// The token is kept in localStorage. After a refresh the user is loaded again
// from GET /api/auth/me, so a refresh does not log anyone out.
// useAuth() -> { user, loading, login(token, user), logout() }
export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));

  const meQuery = useQuery({
    queryKey: QUERY_KEYS.me,
    queryFn: getMe,
    enabled: Boolean(token),
    retry: false,
    staleTime: Infinity,
  });

  const login = useCallback(
    (newToken, user) => {
      localStorage.setItem(TOKEN_KEY, newToken);
      queryClient.setQueryData(QUERY_KEYS.me, { user });
      setToken(newToken);
    },
    [queryClient]
  );

  // Clears the token and every cached response, so the next user on this computer
  // sees nothing of the last one, and goes to the login page.
  // replace: the browser's Back button does not return to the page that was left.
  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    queryClient.clear();
    googleLogout();
    navigate(PATHS.auth, { replace: true });
  }, [queryClient, navigate]);

  // client.js sends this event when the server says the token is not valid
  useEffect(() => {
    window.addEventListener(LOGOUT_EVENT, logout);
    return () => window.removeEventListener(LOGOUT_EVENT, logout);
  }, [logout]);

  const user = token ? meQuery.data?.user ?? null : null;
  const loading = Boolean(token) && meQuery.isPending;

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
