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

// OpenAI errors carry their own status (401 = bad key, 429 = quota).
// Passing them on as-is would make the client think the user is logged out.
function toServiceError(err, signal) {
  // The user left the page: not an OpenAI problem, so it is passed on as it is
  if (signal?.aborted) return err;
  if (err instanceof APIError) {
    console.error('OpenAI error:', err.status, err.message);
    const wrapped = new Error('The AI assistant is not available right now, please try again');
    wrapped.status = 502;
    return wrapped;
  }
  return err;
}

// messages: [{ role: 'user' | 'assistant', content }], oldest first.
// signal: an AbortSignal, to stop OpenAI when the user leaves.
// Waits until OpenAI accepts the request, so a bad key or no credits fails here,
// before anything is sent to the user. Then returns the reply piece by piece:
//   const pieces = await streamChat({ system, messages });
//   for await (const text of pieces) { ... }
export async function streamChat({ system, messages, signal }) {
  let stream;
  try {
    stream = await getClient().chat.completions.create(
      {
        model: process.env.OPENAI_MODEL || DEFAULT_MODEL,
        messages: [{ role: 'system', content: system }, ...messages],
        stream: true,
      },
      { signal }
    );
  } catch (err) {
    throw toServiceError(err, signal);
  }

  return (async function* pieces() {
    try {
      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content;
        if (text) yield text;
      }
    } catch (err) {
      throw toServiceError(err, signal);
    }
  })();
}
