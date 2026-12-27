import { request, streamRequest } from './client.js';

// The AI chat of the logged-in user in one program. Same routes for the teacher and the student.
// Returns { messages: [{ _id, role: 'user' | 'assistant', content, createdAt }], remaining }
export const getChat = (programId) => request(`/chat/${programId}`);

// Sends a message and receives the reply piece by piece, as it is being written.
// onText(text) is called with every new piece. signal: an AbortSignal, to stop in the middle.
// Resolves with { reply, remaining } when the reply is complete and saved.
export async function streamChatMessage(programId, message, { onText, signal } = {}) {
  let result = null;

  await streamRequest(`/chat/${programId}`, {
    method: 'POST',
    body: { message },
    signal,
    onEvent: (event, data) => {
      if (event === 'text') onText?.(data.text);
      else if (event === 'done') result = data;
      else if (event === 'error') throw new Error(data.message);
    },
  });

  if (!result) throw new Error('The answer stopped in the middle, please try again');
  return result;
}

// Students only: the AI explains why an answer the student already sent is wrong.
// Works like streamChatMessage. The question and the explanation are added to the program chat.
// Resolves with { reply, remaining }.
export async function streamMistakeExplanation(programId, { questionId, selected }, { onText, signal } = {}) {
  let result = null;

  await streamRequest(`/chat/${programId}/explain`, {
    method: 'POST',
    body: { questionId, selected },
    signal,
    onEvent: (event, data) => {
      if (event === 'text') onText?.(data.text);
      else if (event === 'done') result = data;
      else if (event === 'error') throw new Error(data.message);
    },
  });

  if (!result) throw new Error('The answer stopped in the middle, please try again');
  return result;
}

// Deletes the conversation, to start a new one
export const clearChat = (programId) => request(`/chat/${programId}`, { method: 'DELETE' });
