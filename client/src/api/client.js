// Owner: Dev A (א)
// Every request goes through here. Use the functions in the other api files, not fetch.

// TODO day 2: add the "Authorization: Bearer <token>" header, and log out on 401.
export async function request(path, { method = 'GET', body } = {}) {
  const isForm = body instanceof FormData;

  const res = await fetch(`/api${path}`, {
    method,
    headers: body && !isForm ? { 'Content-Type': 'application/json' } : undefined,
    body: body && !isForm ? JSON.stringify(body) : body,
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const error = new Error(data?.message || 'The server is not responding');
    error.status = res.status;
    throw error;
  }
  return data;
}
