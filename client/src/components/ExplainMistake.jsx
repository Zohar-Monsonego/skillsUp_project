// "Why was I wrong?": a button under a wrong answer. The AI explains the mistake right there.
// Works anywhere a student sees a wrong answer that the server already checked
// (quiz results, and instant feedback in practice):
//
//   <ExplainMistake programId={programId} questionId={question._id} selected={2} />
//
// The explanation is also saved in the program chat, so the student can ask more in the assistant.

import { useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Sparkles } from 'lucide-react';
import { streamMistakeExplanation } from '../api/chat.api.js';
import { QUERY_KEYS } from '../constants.js';
import Button from './Button.jsx';
import styles from './ExplainMistake.module.css';

export default function ExplainMistake({ programId, questionId, selected }) {
  const queryClient = useQueryClient();
  const [text, setText] = useState('');
  const abortRef = useRef(null);

  // Leaving the page stops the AI, so nobody pays for text nobody reads
  useEffect(() => () => abortRef.current?.abort(), []);

  const explainMutation = useMutation({
    retry: false,
    mutationFn: () => {
      const controller = new AbortController();
      abortRef.current = controller;
      setText('');
      return streamMistakeExplanation(
        programId,
        { questionId, selected },
        { onText: (piece) => setText((prev) => prev + piece), signal: controller.signal }
      );
    },
    // The assistant shows the explanation in the chat, with the remaining messages of today
    onSettled: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.chat(programId) }),
  });

  const { isIdle, isPending, isError, error } = explainMutation;

  if (isIdle) {
    return (
      <div className={styles.action}>
        <Button variant="secondary" onClick={() => explainMutation.mutate()}>
          <Sparkles size={20} aria-hidden="true" />
          Why was I wrong?
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.root} aria-live="polite">
      <p className={styles.title}>
        <Sparkles size={20} aria-hidden="true" />
        AI explanation
      </p>

      {text ? (
        <p className={styles.text}>{text}</p>
      ) : (
        isPending && <p className="muted">Thinking...</p>
      )}

      {isError && (
        <div className={styles.error}>
          <p className="message message-error" role="alert">
            {error.message}
          </p>
          <Button variant="secondary" onClick={() => explainMutation.mutate()}>
            Try again
          </Button>
        </div>
      )}
    </div>
  );
}
