// Owner: Dev A (א)

import { request } from './client.js';

// credential: the ID token that the Google button gives us
// Returns { token, user }, or { needsRegistration: true, name, email } for a new user.
export const googleLogin = (credential) =>
  request('/auth/google', { method: 'POST', body: { credential } });

// Returns { token, user }. joinCode is for a student only.
export const googleRegister = ({ credential, role, joinCode }) =>
  request('/auth/google/register', { method: 'POST', body: { credential, role, joinCode } });

export const getMe = () => request('/auth/me');
