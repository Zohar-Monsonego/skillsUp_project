// Owner: Dev A (א)
// Every request goes through here. Use the functions in the other api files, not fetch.

import { TOKEN_KEY } from '../constants.js';

// AuthContext listens for this event and logs the user out
export const LOGOUT_EVENT = 'skillsup-logout';

// Adds "Authorization: Bearer <token>" to every request.
// A 401 on a request that carried a token means the token is no longer valid -> log out.
export async function request(path, { method = 'GET', body } = {}) {
  const isForm = body instanceof FormData;
  const token = localStorage.getItem(TOKEN_KEY);

  const headers = {};
  if (body && !isForm) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body && !isForm ? JSON.stringify(body) : body,
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && token) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event(LOGOUT_EVENT));
    }
    const error = new Error(data?.message || 'The server is not responding');
    error.status = res.status;
    throw error;
  }
  return data;
}
