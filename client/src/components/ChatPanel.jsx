// AI chat inside one program, for the teacher and the student.
// Usage: <ChatPanel programId={program._id} />
// The suggestions and texts change by the role of the logged-in user.
// Optional: fill (takes the size of its box, with no border), headerActions (more buttons in the
// header), toolbar (a row under the header) and suggestions (instead of the default ones).

import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bot, Check, Copy, Download, RotateCcw, Send } from 'lucide-react';
import Button from './Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { clearChat, getChat, streamChatMessage } from '../api/chat.api.js';
import { OPTIONS_PER_QUESTION, QUERY_KEYS, ROLES } from '../constants.js';
import styles from './ChatPanel.module.css';

// Same limit as the server
const MAX_MESSAGE_LENGTH = 2000;
// From this number of messages left today, the panel shows how many are left
const LOW_REMAINING = 10;
// How long the check mark stays on the copy button
const COPIED_MS = 2000;

const TEXTS = {
  [ROLES.STUDENT]: {
    title: 'AI Tutor',
    empty: 'Ask about the material, get an explanation, or plan what to practise next.',
    suggestions: [
      'Which skills should I work on?',
      'Explain my weakest topic in simple words',
      'Give me a practice question',
    ],
  },
  [ROLES.TEACHER]: {
    title: 'AI Assistant',
    empty: 'Write questions, review material, or get ideas for teaching a topic.',
    suggestions: [
      'Write 5 questions for the first topic as an import file',
      'Suggest a short explanation for a hard topic',
      'What makes a good wrong option in a question?',
    ],
  },
};

export default function ChatPanel({
  programId,
  fill = false,
  headerActions = null,
  toolbar = null,
  suggestions = null,
}) {
  const { user } = useAuth();
  const texts = TEXTS[user?.role] ?? TEXTS[ROLES.STUDENT];
  const queryClient = useQueryClient();
  const listRef = useRef(null);
  const [draft, setDraft] = useState('');
  // The reply while it is being written. The ref has the same text, for the mutation callbacks.
  const [streamText, setStreamText] = useState('');
  const streamedRef = useRef('');
  // Stops the reply that is being written, when the program changes or the chat closes
  const abortRef = useRef(null);

  const chatQuery = useQuery({
    queryKey: QUERY_KEYS.chat(programId),
    queryFn: () => getChat(programId),
  });

  const sendMutation = useMutation({
    // programId travels with the message, in case the user switches program while waiting
    mutationFn: ({ programId: id, message }) => {
      const controller = new AbortController();
      abortRef.current = controller;
      streamedRef.current = '';
      setStreamText('');
      return streamChatMessage(id, message, {
        signal: controller.signal,
        onText: (text) => {
          streamedRef.current += text;
          setStreamText(streamedRef.current);
        },
      });
    },
    // Returning the promise keeps the mutation pending until the saved messages are loaded,
    // so the reply does not blink between the streamed text and the saved one
    onSuccess: (data, { programId: id }) =>
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.chat(id) }),
    onError: (error, { programId: id, message }) => {
      // Stopped on purpose: the user moved to another program
      if (error.name === 'AbortError') return undefined;
      // Nothing was written, so the message was not saved: give the text back
      if (!streamedRef.current) setDraft((current) => current || message);
      // A reply that stopped in the middle is saved, and the count may have changed
      return queryClient.invalidateQueries({ queryKey: QUERY_KEYS.chat(id) });
    },
    onSettled: () => setStreamText(''),
  });

  const clearMutation = useMutation({
    mutationFn: () => clearChat(programId),
    onSuccess: () =>
      queryClient.setQueryData(QUERY_KEYS.chat(programId), (old) => ({ ...old, messages: [] })),
  });

  const messages = chatQuery.data?.messages ?? [];
  // Messages left today, in all programs together
  const remaining = chatQuery.data?.remaining;
  const limitReached = remaining !== undefined && remaining <= 0;
  const pendingText = sendMutation.isPending ? sendMutation.variables.message : null;

  // Keep the newest message in view
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages.length, pendingText, streamText]);

  // A different program is a different chat: stop the reply that is being written
  useEffect(() => {
    sendMutation.reset();
    clearMutation.reset();
    return () => abortRef.current?.abort();
  }, [programId]);

  function send(text) {
    const message = text.trim();
    if (!message || sendMutation.isPending || limitReached) return;
    setDraft('');
    sendMutation.mutate({ programId, message });
  }

  function handleKeyDown(event) {
    // Enter sends, Shift+Enter is a new line
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      send(draft);
    }
  }

  // The limit has its own notice, so its error is not shown twice
  const sendError = sendMutation.error?.name === 'AbortError' ? null : sendMutation.error;
  const error = limitReached ? clearMutation.error : (sendError ?? clearMutation.error);

  return (
    <section className={`${styles.panel} ${fill ? styles.fill : ''}`} aria-label={texts.title}>
      <header className={styles.header}>
        <div className={styles.title}>
          <Bot size={20} aria-hidden="true" />
          <h3>{texts.title}</h3>
        </div>
        <div className={styles.headerActions}>
          <Button
            variant="icon"
            aria-label="New chat"
            title="New chat"
            onClick={() => clearMutation.mutate()}
            disabled={messages.length === 0 || clearMutation.isPending || sendMutation.isPending}
          >
            <RotateCcw size={20} aria-hidden="true" />
          </Button>
          {headerActions}
        </div>
      </header>

      {toolbar && <div className={styles.toolbar}>{toolbar}</div>}

      <div ref={listRef} className={styles.messages} aria-live="polite">
        {renderMessages()}
      </div>

      {error && <p className={`message message-error ${styles.error}`}>{error.message}</p>}
      {limitReached && (
        <p className={`message message-warning ${styles.error}`}>
          You reached today's message limit. You can continue tomorrow.
        </p>
      )}
      {!limitReached && remaining <= LOW_REMAINING && (
        <p className={`hint ${styles.remaining}`}>
          {remaining === 1 ? '1 message' : `${remaining} messages`} left today
        </p>
      )}

      <form
        className={styles.composer}
        onSubmit={(event) => {
          event.preventDefault();
          send(draft);
        }}
      >
        <textarea
          dir="auto"
          rows={1}
          value={draft}
          maxLength={MAX_MESSAGE_LENGTH}
          placeholder="Write a message..."
          aria-label="Message"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          disabled={chatQuery.isError || limitReached}
        />
        <Button
          type="submit"
          aria-label="Send"
          disabled={!draft.trim() || sendMutation.isPending || chatQuery.isError || limitReached}
        >
          <Send size={20} aria-hidden="true" />
        </Button>
      </form>
    </section>
  );

  function renderMessages() {
    if (chatQuery.isPending) return <p className="muted">Loading chat...</p>;
    if (chatQuery.isError) {
      return <p className="message message-error">{chatQuery.error.message}</p>;
    }

    if (messages.length === 0 && !pendingText) {
      return (
        <div className={styles.empty}>
          <p className="muted">{texts.empty}</p>
          <div className={styles.suggestions}>
            {(suggestions ?? texts.suggestions).map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                className={styles.suggestion}
                onClick={() => send(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      );
    }

    return (
      <>
        {messages.map((message) => (
          <Message key={message._id} role={message.role} content={message.content} />
        ))}
        {pendingText && (
          <>
            <Message role="user" content={pendingText} />
            {streamText ? (
              <Message role="assistant" content={streamText} streaming />
            ) : (
              <p className={`muted ${styles.thinking}`}>Thinking...</p>
            )}
          </>
        )}
      </>
    );
  }
}

// streaming: the reply is still being written, so it ends with a blinking cursor
function Message({ role, content, streaming = false }) {
  const roleClass = role === 'user' ? styles.user : styles.assistant;
  // A reply that is a questions file gets a download button (only when it is finished)
  const questions = useMemo(
    () => (role === 'assistant' && !streaming ? readQuestionsFile(content) : null),
    [role, streaming, content]
  );
  return (
    <div dir="auto" className={`${styles.message} ${roleClass} ${streaming ? styles.streaming : ''}`}>
      {/* Sticky, so the button stays in view while the start of a long message is scrolled away */}
      {!streaming && (
        <div className={styles.copyBar}>
          <CopyMessageButton text={content} />
        </div>
      )}
      {content}
      {questions && (
        <div className={styles.messageActions}>
          <button
            type="button"
            className={styles.downloadButton}
            onClick={() => downloadQuestionsFile(questions)}
          >
            <Download size={16} aria-hidden="true" />
            Download questions file ({questions.length})
          </button>
        </div>
      )}
    </div>
  );
}

// The questions in a reply, when the whole reply is a questions file for import
// (the format the AI is told to write, in server/services/chatPrompts.js). Otherwise null.
// The server checks the file again on import, also that each skill is in the topic.
function readQuestionsFile(content) {
  // Code fences around the JSON (```json ... ```) are not part of the file
  const text = content
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');
  if (!text.startsWith('[')) return null;

  let list;
  try {
    list = JSON.parse(text);
  } catch {
    return null;
  }

  const isText = (value) => typeof value === 'string' && value.trim() !== '';
  const isQuestion = (item) =>
    item !== null &&
    typeof item === 'object' &&
    isText(item.question) &&
    isText(item.skill) &&
    Array.isArray(item.options) &&
    item.options.length === OPTIONS_PER_QUESTION &&
    item.options.every(isText) &&
    Number.isInteger(item.correctAnswer) &&
    item.correctAnswer >= 0 &&
    item.correctAnswer < OPTIONS_PER_QUESTION;

  return Array.isArray(list) && list.length > 0 && list.every(isQuestion) ? list : null;
}

// Saves the questions as questions.json, ready for "Import questions" in a topic
function downloadQuestionsFile(questions) {
  const blob = new Blob([JSON.stringify(questions, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'questions.json';
  link.click();
  URL.revokeObjectURL(url);
}

function CopyMessageButton({ text }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // The browser blocked the clipboard. The text is still on the screen.
    }
  }

  const label = copied ? 'Copied' : 'Copy message';
  return (
    <button
      type="button"
      className={styles.copyButton}
      onClick={copy}
      aria-label={label}
      title={label}
    >
      {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
    </button>
  );
}
