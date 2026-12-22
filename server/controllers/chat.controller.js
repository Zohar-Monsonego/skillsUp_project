// AI chat for the teacher and the student, always inside one program.

import Program from '../models/Program.js';
import User from '../models/User.js';
import Conversation from '../models/Conversation.js';
import Result from '../models/Result.js';
import { ROLES } from '../constants.js';
import { streamChat } from '../services/ai.js';
import { buildSystemPrompt } from '../services/chatPrompts.js';
import { calculateProgress } from '../services/progress.js';
import { getRemaining, refundMessage, countMessage } from '../services/chatLimit.js';

const MAX_MESSAGE_LENGTH = 2000;
// How many earlier messages the AI sees, and how many are kept in the database
const HISTORY_FOR_AI = 20;
const HISTORY_STORED = 200;

function fail(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

// A teacher can chat only about her own programs, a student only about programs she joined.
async function loadProgram(req) {
  const program = await Program.findById(req.params.programId);
  if (!program) throw fail(404, 'Program not found');

  const allowed =
    req.user.role === ROLES.TEACHER
      ? program.teacher.equals(req.user.id)
      : await User.exists({ _id: req.user.id, programs: program._id });

  if (!allowed) throw fail(403, 'You do not have permission to do this');
  return program;
}

// The student's scores in this program, so the tutor can talk about weak skills.
// Calculated again for every message, so a quiz the student just finished is included.
async function loadStudentProgress(req, program) {
  if (req.user.role !== ROLES.STUDENT) return undefined;
  const results = await Result.find({ student: req.user.id, program: program._id });
  return calculateProgress(program, results);
}

function toClient(message) {
  return { _id: message._id, role: message.role, content: message.content, createdAt: message.createdAt };
}

// GET /api/chat/:programId
// remaining: how many messages the user can still send today, in all programs
export async function getConversation(req, res) {
  const program = await loadProgram(req);
  const [conversation, remaining] = await Promise.all([
    Conversation.findOne({ user: req.user.id, program: program._id }),
    getRemaining(req.user.id),
  ]);
  res.json({ messages: (conversation?.messages ?? []).map(toClient), remaining });
}

// One Server-Sent Event: "event: <name>" and one line of JSON
function sendEvent(res, event, data) {
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

// POST /api/chat/:programId   body: { message }
// Answers with Server-Sent Events, so the reply shows while it is being written:
//   event: text   data: { text }                  a piece of the reply, many times
//   event: done   data: { reply, remaining }      the saved reply, at the end
//   event: error  data: { message }               the reply stopped in the middle
// Errors before the reply starts (400, 403, 429, 502...) come back as usual: { message }.
export async function sendMessage(req, res) {
  const content = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  if (!content) throw fail(400, 'Please write a message');
  if (content.length > MAX_MESSAGE_LENGTH) {
    throw fail(400, `A message can be up to ${MAX_MESSAGE_LENGTH} characters`);
  }

  const program = await loadProgram(req);
  const conversation =
    (await Conversation.findOne({ user: req.user.id, program: program._id })) ??
    new Conversation({ user: req.user.id, program: program._id, messages: [] });

  const history = conversation.messages
    .slice(-HISTORY_FOR_AI)
    .map(({ role, content: text }) => ({ role, content: text }));

  const progress = await loadStudentProgress(req, program);

  // The user closed the page or the chat: stop OpenAI, so we do not pay for text nobody reads
  const abort = new AbortController();
  res.on('close', () => {
    if (!res.writableEnded) abort.abort();
  });

  // Counted before calling OpenAI, and given back if nothing was written
  const remaining = await countMessage(req.user.id);
  let pieces;
  try {
    pieces = await streamChat({
      system: buildSystemPrompt(req.user.role, program, progress),
      messages: [...history, { role: 'user', content }],
      signal: abort.signal,
    });
  } catch (err) {
    await refundMessage(req.user.id);
    throw err;
  }

  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
  });

  let reply = '';
  let streamError = null;
  try {
    for await (const text of pieces) {
      reply += text;
      sendEvent(res, 'text', { text });
    }
  } catch (err) {
    streamError = err;
    if (!abort.signal.aborted) console.error('AI reply stopped:', err.message);
  }

  // Nothing was written: the message does not count and is not saved
  if (!reply.trim()) {
    await refundMessage(req.user.id);
    if (!abort.signal.aborted) {
      sendEvent(res, 'error', { message: 'The AI assistant did not answer, please try again' });
    }
    return res.end();
  }

  // Even a reply that stopped in the middle is saved, so the chat shows what the user saw
  conversation.messages.push({ role: 'user', content }, { role: 'assistant', content: reply });
  if (conversation.messages.length > HISTORY_STORED) {
    conversation.messages = conversation.messages.slice(-HISTORY_STORED);
  }
  await conversation.save();

  if (abort.signal.aborted) return res.end();
  if (streamError) {
    sendEvent(res, 'error', { message: 'The answer stopped in the middle, please try again' });
  } else {
    sendEvent(res, 'done', { reply: toClient(conversation.messages.at(-1)), remaining });
  }
  res.end();
}

// DELETE /api/chat/:programId   starts a new chat
export async function clearConversation(req, res) {
  const program = await loadProgram(req);
  await Conversation.deleteOne({ user: req.user.id, program: program._id });
  res.status(204).end();
}
