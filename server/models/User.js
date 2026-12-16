// Owner: Dev A (א)

import mongoose from 'mongoose';
import { ROLES } from '../constants.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Google account id (the "sub" field of the verified Google ID token)
    googleId: { type: String, required: true, unique: true },
    // Profile picture URL from Google
    avatar: { type: String },
    role: { type: String, enum: Object.values(ROLES), required: true },
    // Courses that a student joined
    programs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Program' }],
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
