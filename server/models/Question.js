// Owner: Dev B (ב)

import mongoose from 'mongoose';
import { CODE_LANGUAGES, MAX_CODE_LENGTH, OPTIONS_PER_QUESTION } from '../constants.js';

const questionSchema = new mongoose.Schema({
  program: { type: mongoose.Schema.Types.ObjectId, ref: 'Program', required: true, index: true },
  topicId: { type: mongoose.Schema.Types.ObjectId, required: true },
  skillId: { type: mongoose.Schema.Types.ObjectId, required: true },
  question: { type: String, required: true, trim: true },
  // Optional code snippet, shown under the question text. Not trimmed: its indentation matters.
  // A question with code is a "code question"; there is no separate type field.
  code: { type: String, maxlength: MAX_CODE_LENGTH },
  // The language of the code, for display only. Missing when there is no code (or it was not given).
  language: { type: String, enum: CODE_LANGUAGES },
  options: {
    type: [String],
    validate: {
      validator: (options) => options.length === OPTIONS_PER_QUESTION,
      message: `A question needs exactly ${OPTIONS_PER_QUESTION} options`,
    },
  },
  // codeOptions[i] = true: options[i] is code (shown as a code block). Missing = every option is text,
  // so questions saved before this field existed need no change.
  codeOptions: {
    type: [Boolean],
    default: undefined,
    validate: {
      validator: (flags) => flags.length === OPTIONS_PER_QUESTION,
      message: `codeOptions needs exactly ${OPTIONS_PER_QUESTION} values`,
    },
  },
  // Index of the correct option. Never send it to the client before the quiz is submitted.
  correctAnswer: { type: Number, required: true, enum: [0, 1, 2, 3] },
});

export default mongoose.model('Question', questionSchema);
