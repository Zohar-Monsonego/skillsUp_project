// AI chat: the only place that talks to OpenAI.
// The key stays on the server: OPENAI_API_KEY in server/.env. It never goes to the client.

import OpenAI, { APIError } from 'openai';

// Change it in .env without touching the code: OPENAI_MODEL=...
const DEFAULT_MODEL = 'gpt-4o-mini';

let client;

function getClient() {
  if (!process.env.OPENAI_API_KEY) {
    const err = new Error('The AI assistant is not set up yet');
    err.status = 503;
    throw err;
  }
  client ??= new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return client;
}

// messages: [{ role: 'user' | 'assistant', content }], oldest first.
// Returns the assistant's reply as text.
export async function chat({ system, messages }) {
  try {
    const completion = await getClient().chat.completions.create({
      model: process.env.OPENAI_MODEL || DEFAULT_MODEL,
      messages: [{ role: 'system', content: system }, ...messages],
    });
    return completion.choices[0]?.message?.content?.trim() || '';
  } catch (err) {
    // OpenAI errors carry their own status (401 = bad key, 429 = quota).
    // Passing them on as-is would make the client think the user is logged out.
    if (err instanceof APIError) {
      console.error('OpenAI error:', err.status, err.message);
      const wrapped = new Error('The AI assistant is not available right now, please try again');
      wrapped.status = 502;
      throw wrapped;
    }
    throw err;
  }
}
