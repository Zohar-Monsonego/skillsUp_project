// Owner: Dev A (א)

import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

// TODO day 2: login, register, logout, and loading the user from GET /api/auth/me
// after a refresh, so that the user stays logged in.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  return <AuthContext.Provider value={{ user, setUser }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
