import { request } from './client.js';

// The AI chat of the logged-in user in one program. Same routes for the teacher and the student.
// Returns { messages: [{ _id, role: 'user' | 'assistant', content, createdAt }] }
export const getChat = (programId) => request(`/chat/${programId}`);

// Returns { reply: { _id, role: 'assistant', content, createdAt } }
export const sendChatMessage = (programId, message) =>
  request(`/chat/${programId}`, { method: 'POST', body: { message } });

// Deletes the conversation, to start a new one
export const clearChat = (programId) => request(`/chat/${programId}`, { method: 'DELETE' });
