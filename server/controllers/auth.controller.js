// Owner: Dev A (א)

// TODO: Body: { name, email, password, role, joinCode? }
// Student: check the join code first, and only then create the user.
// Returns { token, user }. Email already exists -> 409.
export async function register(req, res) {
  res.status(501).json({ message: 'TODO (Dev A): register' });
}

// TODO: Body: { email, password }. Returns { token, user }.
// Wrong email or password -> 401, with the same message for both.
export async function login(req, res) {
  res.status(501).json({ message: 'TODO (Dev A): login' });
}

// TODO: Returns the logged-in user, without the password.
export async function me(req, res) {
  res.status(501).json({ message: 'TODO (Dev A): me' });
}
