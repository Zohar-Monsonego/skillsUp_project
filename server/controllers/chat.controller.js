// AI chat for the teacher and the student, always inside one program.

import mongoose from 'mongoose';
import Program from '../models/Program.js';
import Question from '../models/Question.js';
import User from '../models/User.js';
import Conversation from '../models/Conversation.js';
import Result from '../models/Result.js';
import { OPTIONS_PER_QUESTION, ROLES } from '../constants.js';
import { streamChat } from '../services/ai.js';
import { buildMistakePrompt, buildSystemPrompt } from '../services/chatPrompts.js';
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

  await streamAndSave(req, res, conversation, {
    system: buildSystemPrompt(req.user.role, program, progress),
    messages: [...history, { role: 'user', content }],
    userMessage: content,
  });
}

// Sends the AI reply as Server-Sent Events (see sendMessage) and saves it in the conversation,
// after userMessage. Counts one message of the daily limit, and gives it back if nothing was written.
async function streamAndSave(req, res, conversation, { system, messages, userMessage }) {
  // The user closed the page or the chat: stop OpenAI, so we do not pay for text nobody reads
  const abort = new AbortController();
  res.on('close', () => {
    if (!res.writableEnded) abort.abort();
  });

  // Counted before calling OpenAI, and given back if nothing was written
  const remaining = await countMessage(req.user.id);
  let pieces;
  try {
    pieces = await streamChat({ system, messages, signal: abort.signal });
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
  conversation.messages.push({ role: 'user', content: userMessage }, { role: 'assistant', content: reply });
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

// POST /api/chat/:programId/explain   body: { questionId, selected }
// "Why was I wrong?": the AI explains one wrong answer. Students only.
// Answers with the same Server-Sent Events as sendMessage.
// The question, the correct answer and the topic come from the database, not from the client.
// Allowed only for an answer the student already sent and saw checked (a Result has it),
// so this cannot be used to get the correct answer of a question before answering it.
// The question and the explanation are saved in the program chat, so the student can ask more there.
export async function explainMistake(req, res) {
  if (req.user.role !== ROLES.STUDENT) throw fail(403, 'Only students can ask about their mistakes');

  const { questionId, selected } = req.body ?? {};
  if (!mongoose.isValidObjectId(questionId)) throw fail(400, 'The question is not valid');
  if (!Number.isInteger(selected) || selected < 0 || selected >= OPTIONS_PER_QUESTION) {
    throw fail(400, 'The answer is not valid');
  }

  const program = await loadProgram(req);
  const question = await Question.findOne({ _id: questionId, program: program._id });
  if (!question) throw fail(404, 'Question not found');
  if (selected === question.correctAnswer) throw fail(400, 'This answer is correct');

  const answered = await Result.exists({
    student: req.user.id,
    program: program._id,
    answers: { $elemMatch: { question: question._id, selected } },
  });
  if (!answered) throw fail(403, 'You can ask about a question only after you answer it');

  const conversation =
    (await Conversation.findOne({ user: req.user.id, program: program._id })) ??
    new Conversation({ user: req.user.id, program: program._id, messages: [] });

  // What the chat shows as the student's message
  const userMessage = `Why is my answer wrong?\n\n${question.question}\nMy answer: ${question.options[selected]}\nCorrect answer: ${question.options[question.correctAnswer]}`;

  await streamAndSave(req, res, conversation, {
    system: buildMistakePrompt(program, question, selected),
    messages: [{ role: 'user', content: userMessage }],
    userMessage,
  });
}

// DELETE /api/chat/:programId   starts a new chat
export async function clearConversation(req, res) {
  const program = await loadProgram(req);
  await Conversation.deleteOne({ user: req.user.id, program: program._id });
  res.status(204).end();
}
