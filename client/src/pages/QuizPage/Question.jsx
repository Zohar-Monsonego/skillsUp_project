// Owner: Dev D (ד)

import { Check, X } from 'lucide-react';
import ExplainMistake from '../../components/ExplainMistake.jsx';
import styles from './Question.module.css';

// feedback (practice only): { isCorrect, correctAnswer } once the answer was checked.
// Then the answers are locked: the right one is green, a wrong pick is red.
// checking: the answer was sent and the result is not back yet.
// programId: with feedback on a wrong answer, a "Why was I wrong?" button asks the AI.
export default function Question({
  question,
  selected,
  onSelect,
  feedback,
  checking = false,
  programId,
}) {
  const locked = Boolean(feedback) || checking;

  function optionClass(index) {
    if (feedback) {
      if (index === feedback.correctAnswer) return styles.correct;
      if (index === selected) return styles.wrong;
      return styles.faded;
    }
    return selected === index ? styles.selected : '';
  }

  return (
    <section className={styles.root}>
      <h2>{question.question}</h2>

      <div className={styles.options}>
        {question.options.map((option, index) => (
          <button
            key={index}
            type="button"
            aria-pressed={selected === index}
            disabled={locked}
            className={`${styles.option} ${optionClass(index)}`}
            onClick={() => onSelect(index)}
          >
            <span>{String.fromCharCode(65 + index)}.</span>
            <span className={styles.optionText}>{option}</span>
            {feedback && index === feedback.correctAnswer && (
              <Check size={20} className={styles.mark} aria-label="Correct answer" />
            )}
            {feedback && !feedback.isCorrect && index === selected && (
              <X size={20} className={styles.mark} aria-label="Your answer" />
            )}
          </button>
        ))}
      </div>

      {/* Read out by screen readers as soon as it appears */}
      <div aria-live="polite">
        {feedback && (
          <p
            className={`${styles.feedback} ${feedback.isCorrect ? styles.feedbackRight : styles.feedbackWrong}`}
          >
            {feedback.isCorrect ? (
              <>
                <strong>Correct!</strong> Nice work.
              </>
            ) : (
              <>
                <strong>Not quite.</strong> The correct answer is{' '}
                <strong>
                  {String.fromCharCode(65 + feedback.correctAnswer)}.{' '}
                  {question.options[feedback.correctAnswer]}
                </strong>
              </>
            )}
          </p>
        )}
      </div>

      {feedback && !feedback.isCorrect && programId && (
        <ExplainMistake
          key={question._id}
          programId={programId}
          questionId={question._id}
          selected={selected}
        />
      )}
    </section>
  );
}
