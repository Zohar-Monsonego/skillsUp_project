// AI chat inside one program, for the teacher and the student.
// Usage: <ChatPanel programId={program._id} />
// The suggestions and texts change by the role of the logged-in user.

import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bot, RotateCcw, Send } from 'lucide-react';
import Button from './Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { clearChat, getChat, sendChatMessage } from '../api/chat.api.js';
import { QUERY_KEYS, ROLES } from '../constants.js';
import styles from './ChatPanel.module.css';

// Same limit as the server
const MAX_MESSAGE_LENGTH = 2000;

const TEXTS = {
  [ROLES.STUDENT]: {
    title: 'AI Tutor',
    empty: 'Ask about the material, get an explanation, or plan what to practise next.',
    suggestions: [
      'Explain the first topic to me in simple words',
      'Give me a practice question',
      'How should I prepare for the quiz?',
    ],
  },
  [ROLES.TEACHER]: {
    title: 'AI Assistant',
    empty: 'Write questions, review material, or get ideas for teaching a topic.',
    suggestions: [
      'Write 5 multiple-choice questions for the first topic',
      'Suggest a short explanation for a hard topic',
      'What makes a good wrong option in a question?',
    ],
  },
};

export default function ChatPanel({ programId }) {
  const { user } = useAuth();
  const texts = TEXTS[user?.role] ?? TEXTS[ROLES.STUDENT];
  const queryClient = useQueryClient();
  const listRef = useRef(null);
  const [draft, setDraft] = useState('');

  const chatQuery = useQuery({
    queryKey: QUERY_KEYS.chat(programId),
    queryFn: () => getChat(programId),
  });

  const sendMutation = useMutation({
    // programId travels with the message, in case the user switches program while waiting
    mutationFn: ({ programId: id, message }) => sendChatMessage(id, message),
    // Returning the promise keeps the mutation pending until the new messages are loaded
    onSuccess: (data, { programId: id }) =>
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.chat(id) }),
    // Gives the text back, so nothing the user wrote is lost
    onError: (error, { message }) => setDraft((current) => current || message),
  });

  const clearMutation = useMutation({
    mutationFn: () => clearChat(programId),
    onSuccess: () => queryClient.setQueryData(QUERY_KEYS.chat(programId), { messages: [] }),
  });

  const messages = chatQuery.data?.messages ?? [];
  const pendingText = sendMutation.isPending ? sendMutation.variables.message : null;

  // Keep the newest message in view
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages.length, pendingText]);

  // A different program is a different chat
  useEffect(() => {
    sendMutation.reset();
    clearMutation.reset();
  }, [programId]);

  function send(text) {
    const message = text.trim();
    if (!message || sendMutation.isPending) return;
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

  const error = sendMutation.error ?? clearMutation.error;

  return (
    <section className={styles.panel} aria-label={texts.title}>
      <header className={styles.header}>
        <div className={styles.title}>
          <Bot size={20} aria-hidden="true" />
          <h3>{texts.title}</h3>
        </div>
        <Button
          variant="icon"
          aria-label="New chat"
          title="New chat"
          onClick={() => clearMutation.mutate()}
          disabled={messages.length === 0 || clearMutation.isPending || sendMutation.isPending}
        >
          <RotateCcw size={20} aria-hidden="true" />
        </Button>
      </header>

      <div ref={listRef} className={styles.messages} aria-live="polite">
        {renderMessages()}
      </div>

      {error && <p className={`message message-error ${styles.error}`}>{error.message}</p>}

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
          disabled={chatQuery.isError}
        />
        <Button
          type="submit"
          aria-label="Send"
          disabled={!draft.trim() || sendMutation.isPending || chatQuery.isError}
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
            {texts.suggestions.map((suggestion) => (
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
            <p className={`muted ${styles.thinking}`}>Thinking...</p>
          </>
        )}
      </>
    );
  }
}

function Message({ role, content }) {
  return (
    <div dir="auto" className={`${styles.message} ${role === 'user' ? styles.user : styles.assistant}`}>
      {content}
    </div>
  );
}
