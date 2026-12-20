// Owner: Dev B (ב)

import mongoose from 'mongoose';
import { DEFAULT_TARGET_SCORE } from '../constants.js';

// Topics and skills get an _id automatically.
// Keep the same _id when a program is edited: results point to skill ids.
const skillSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
});

const topicSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  text: { type: String, default: '' },
  pdfUrl: { type: String, default: '' },
  pdfName: { type: String, default: '' }, // the original file name, shown to the teacher and the student
  skills: [skillSchema],
});

const programSchema = new mongoose.Schema(
  {
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    targetScore: { type: Number, default: DEFAULT_TARGET_SCORE, min: 0, max: 100 },
    joinCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    published: { type: Boolean, default: false },
    topics: [topicSchema],
  },
  { timestamps: true }
);

export default mongoose.model('Program', programSchema);