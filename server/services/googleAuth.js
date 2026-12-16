// Owner: Dev A (א)
// Checks the ID token ("credential") that Google gives the client after sign-in.

import { OAuth2Client } from 'google-auth-library';

const client = new OAuth2Client();

// Returns { googleId, email, name, avatar } or throws a 401.
// Never trust an email or name sent by the client: take them from here.
export async function verifyGoogleToken(credential) {
  if (!credential || typeof credential !== 'string') {
    const err = new Error('Google sign-in is missing');
    err.status = 400;
    throw err;
  }

  let payload;
  try {
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch {
    const err = new Error('Google sign-in failed, please try again');
    err.status = 401;
    throw err;
  }

  if (!payload?.sub || !payload.email || !payload.email_verified) {
    const err = new Error('Your Google email is not verified');
    err.status = 401;
    throw err;
  }

  return {
    googleId: payload.sub,
    email: payload.email.toLowerCase(),
    name: payload.name || payload.email.split('@')[0],
    avatar: payload.picture,
  };
}
