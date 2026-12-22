// The daily limit of AI chat messages for each user, in all her programs together.
// Every message costs money at OpenAI, so nobody can send without a limit.

import ChatUsage from '../models/ChatUsage.js';

export const DAILY_MESSAGE_LIMIT = 50;

// "2026-12-22" in the server's time zone, so the count starts again at local midnight
const today = () => new Date().toLocaleDateString('en-CA');

export async function getRemaining(userId) {
  const usage = await ChatUsage.findOne({ user: userId, day: today() }).lean();
  return DAILY_MESSAGE_LIMIT - (usage?.count ?? 0);
}

// Counts one message and returns how many are left today.
// No messages left -> 429. Done in one atomic update, so two messages at the same moment
// cannot both pass the limit.
export async function countMessage(userId) {
  try {
    const usage = await ChatUsage.findOneAndUpdate(
      { user: userId, day: today(), count: { $lt: DAILY_MESSAGE_LIMIT } },
      { $inc: { count: 1 } },
      { upsert: true, returnDocument: 'after' }
    );
    return DAILY_MESSAGE_LIMIT - usage.count;
  } catch (err) {
    // The day is full, so the filter found nothing and the upsert hit the unique index
    if (err.code === 11000) {
      const limitErr = new Error(
        `You reached today's limit of ${DAILY_MESSAGE_LIMIT} messages. You can continue tomorrow.`
      );
      limitErr.status = 429;
      throw limitErr;
    }
    throw err;
  }
}

// Gives the message back when the AI did not answer, so a failure does not use up the limit
export async function refundMessage(userId) {
  await ChatUsage.updateOne({ user: userId, day: today(), count: { $gt: 0 } }, { $inc: { count: -1 } });
}
