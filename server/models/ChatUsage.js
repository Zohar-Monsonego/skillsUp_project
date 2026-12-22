// How many AI chat messages a user sent on one day, for the daily limit.
// Kept apart from Conversation, so starting a new chat does not reset the count.

import mongoose from 'mongoose';

const TWO_DAYS_IN_SECONDS = 60 * 60 * 24 * 2;

const chatUsageSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  // The server's local date, for example "2026-12-22"
  day: { type: String, required: true },
  count: { type: Number, default: 0 },
  // MongoDB deletes old days by itself
  createdAt: { type: Date, default: Date.now, expires: TWO_DAYS_IN_SECONDS },
});

chatUsageSchema.index({ user: 1, day: 1 }, { unique: true });

export default mongoose.model('ChatUsage', chatUsageSchema);
