// Owner: Dev B (ב)

import mongoose from 'mongoose';
import { OPTIONS_PER_QUESTION } from '../constants.js';

const questionSchema = new mongoose.Schema({
  program: { type: mongoose.Schema.Types.ObjectId, ref: 'Program', required: true, index: true },
  topicId: { type: mongoose.Schema.Types.ObjectId, required: true },
  skillId: { type: mongoose.Schema.Types.ObjectId, required: true },
  question: { type: String, required: true, trim: true },
  options: {
    type: [String],
    validate: {
      validator: (options) => options.length === OPTIONS_PER_QUESTION,
      message: `A question needs exactly ${OPTIONS_PER_QUESTION} options`,
    },
  },
  // Index of the correct option. Never send it to the client before the quiz is submitted.
  correctAnswer: { type: Number, required: true, enum: [0, 1, 2, 3] },
});

export default mongoose.model('Question', questionSchema);
