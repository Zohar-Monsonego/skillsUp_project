// Owner: Dev A (א)

import mongoose from 'mongoose';
import { ROLES } from '../constants.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Only the bcrypt hash. Hidden by default; in login use .select('+password')
    password: { type: String, required: true, select: false },
    role: { type: String, enum: Object.values(ROLES), required: true },
    // Courses that a student joined
    programs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Program' }],
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
