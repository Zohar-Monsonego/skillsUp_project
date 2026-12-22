// Owner: Dev A (א)

import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Program from '../models/Program.js';
import { ROLES } from '../constants.js';
import { verifyGoogleToken } from '../services/googleAuth.js';

const TOKEN_LIFETIME = '7d';

// The payload must stay { id, role }: requireAuth reads exactly these.
function createToken(user) {
  return jwt.sign({ id: user._id.toString(), role: user.role }, process.env.JWT_SECRET, {
    expiresIn: TOKEN_LIFETIME,
  });
}

function publicUser(user) {
  return { _id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar };
}

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

// POST /api/auth/google   body: { credential }
// Known user -> { token, user }. New user -> { needsRegistration: true, name, email }.
export async function googleLogin(req, res) {
  const google = await verifyGoogleToken(req.body?.credential);

  const user = await User.findOne({ googleId: google.googleId });
  if (!user) {
    return res.json({ needsRegistration: true, name: google.name, email: google.email });
  }

  res.json({ token: createToken(user), user: publicUser(user) });
}

// POST /api/auth/google/register   body: { credential, role, joinCode? }
// The join code is optional: a student can join a program later from the dashboard.
// If one is sent, it is checked before the user is created.
// Returns { token, user }. Already registered -> 409. Wrong join code -> 404.
export async function googleRegister(req, res) {
  const { credential, role, joinCode } = req.body || {};
  const google = await verifyGoogleToken(credential);

  if (!Object.values(ROLES).includes(role)) {
    throw httpError(400, 'Please choose a role');
  }

  const exists = await User.exists({
    $or: [{ googleId: google.googleId }, { email: google.email }],
  });
  if (exists) {
    throw httpError(409, 'This account is already registered, please log in');
  }

  let program = null;
  const code = typeof joinCode === 'string' ? joinCode.trim().toUpperCase() : '';
  if (role === ROLES.STUDENT && code) {
    program = await Program.findOne({ joinCode: code, published: true });
    if (!program) throw httpError(404, 'Wrong join code');
  }

  const user = await User.create({
    name: google.name,
    email: google.email,
    googleId: google.googleId,
    avatar: google.avatar,
    role,
    programs: program ? [program._id] : [],
  });

  res.status(201).json({ token: createToken(user), user: publicUser(user) });
}

// GET /api/auth/me   (after requireAuth)
export async function me(req, res) {
  const user = await User.findById(req.user.id);
  if (!user) throw httpError(401, 'Please log in again');

  res.json({ user: publicUser(user) });
}
