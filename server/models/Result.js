// Owner: Dev D (ד)

import mongoose from 'mongoose';
import { QUIZ_TYPES } from '../constants.js';

const answerSchema = new mongoose.Schema(
  {
    question: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
    skillId: { type: mongoose.Schema.Types.ObjectId, required: true },
    selected: { type: Number, required: true, enum: [0, 1, 2, 3] },
    isCorrect: { type: Boolean, required: true },
  },
  { _id: false }
);

const resultSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    program: { type: mongoose.Schema.Types.ObjectId, ref: 'Program', required: true, index: true },
    // general = the whole course, topic = one topic, focused = one skill
    type: { type: String, enum: Object.values(QUIZ_TYPES), required: true },
    score: { type: Number, required: true, min: 0, max: 100 },
    answers: [answerSchema],
  },
  { timestamps: true }
);

export default mongoose.model('Result', resultSchema);
