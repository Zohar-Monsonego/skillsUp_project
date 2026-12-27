// Owner: Dev D

import { useState } from 'react';
import ExplainMistake from '../../components/ExplainMistake.jsx';
import styles from './MistakeReview.module.css';

export default function MistakeReview({ mistakes, programId }) {
  const [isOpen, setIsOpen] = useState(false);

  if (mistakes.length === 0) {
    return (
      <section className={styles.perfect}>
        <h2>Perfect Score!</h2>
        <p>Excellent work! You made no mistakes.</p>
      </section>
    );
  }

  return (
    <section className={styles.root}>

      <button
        type="button"
        className={styles.toggle}
        onClick={() => setIsOpen(prev => !prev)}
        aria-expanded={isOpen}
      >
        <div>
          <h2>Review Mistakes</h2>

          <span>
            {mistakes.length} mistakes to review
          </span>
        </div>

        <span>{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <div className={styles.list}>

          {mistakes.map((mistake, index) => (

            <article
              key={mistake.questionId}
              className={styles.card}
            >

              <p className={styles.questionNumber}>
                MISTAKE {index + 1}
              </p>

              <h3>{mistake.question}</h3>

              <div className={styles.options}>

                {mistake.options.map((option, optionIndex) => {

                  const isCorrect =
                    optionIndex === mistake.correctAnswer;

                  const isSelected =
                    optionIndex === mistake.selected;

                  return (
                    <div
                      key={optionIndex}
                      className={`
                        ${styles.option}
                        ${isCorrect ? styles.correct : ''}
                        ${isSelected && !isCorrect
                          ? styles.incorrect
                          : ''}
                      `}
                    >

                      <span>
                        {String.fromCharCode(65 + optionIndex)}.
                        {' '}{option}
                      </span>

                      {isCorrect && (
                        <small>✓ Correct answer</small>
                      )}

                      {isSelected && !isCorrect && (
                        <small>✕ Your answer</small>
                      )}

                    </div>
                  );
                })}

              </div>

              <ExplainMistake
                programId={programId}
                questionId={mistake.questionId}
                selected={mistake.selected}
              />

            </article>
          ))}

        </div>
      )}

    </section>
  );
}