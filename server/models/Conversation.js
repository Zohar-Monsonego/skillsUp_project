// One AI chat per user per program.

import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const conversationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    program: { type: mongoose.Schema.Types.ObjectId, ref: 'Program', required: true },
    messages: [messageSchema],
  },
  { timestamps: true }
);

conversationSchema.index({ user: 1, program: 1 }, { unique: true });

export default mongoose.model('Conversation', conversationSchema);
