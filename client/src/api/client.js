// Owner: Dev A (א)
// Every request goes through here. Use the functions in the other api files, not fetch.

import { TOKEN_KEY } from '../constants.js';

// AuthContext listens for this event and logs the user out
export const LOGOUT_EVENT = 'skillsup-logout';

// Adds "Authorization: Bearer <token>" to every request.
// A 401 on a request that carried a token means the token is no longer valid -> log out.
async function send(path, { method = 'GET', body, signal } = {}) {
  const isForm = body instanceof FormData;
  const token = localStorage.getItem(TOKEN_KEY);

  const headers = {};
  if (body && !isForm) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body && !isForm ? JSON.stringify(body) : body,
    signal,
  });

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    if (res.status === 401 && token) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event(LOGOUT_EVENT));
    }
    const error = new Error(data?.message || 'The server is not responding');
    error.status = res.status;
    throw error;
  }
  return res;
}

export async function request(path, options) {
  const res = await send(path, options);
  return res.json().catch(() => null);
}

// For a route that answers with Server-Sent Events (the AI chat).
// Calls onEvent(name, data) for every event as soon as it arrives, and resolves at the end.
// An error thrown inside onEvent stops the reading and rejects.
export async function streamRequest(path, { onEvent, ...options }) {
  const res = await send(path, options);
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      // Events are separated by an empty line. The last part may not be complete yet.
      const parts = buffer.split('\n\n');
      buffer = parts.pop();
      for (const part of parts) {
        let event = 'message';
        let data = '';
        for (const line of part.split('\n')) {
          if (line.startsWith('event:')) event = line.slice(6).trim();
          else if (line.startsWith('data:')) data += line.slice(5).trim();
        }
        if (data) onEvent(event, JSON.parse(data));
      }
    }
  } catch (err) {
    reader.cancel().catch(() => {});
    throw err;
  }
}
