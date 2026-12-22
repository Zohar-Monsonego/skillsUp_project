// Owner: Dev D (ד)

import styles from './Question.module.css';

export default function Question({
  question,
  selected,
  onSelect
}) {
  return (
    <section className={styles.root}>
      <h2>{question.question}</h2>

      <div className={styles.options}>
        {question.options.map((option, index) => (
          <button
            key={index}
            type="button"
            aria-pressed={selected === index}
            className={`${styles.option} ${
              selected === index ? styles.selected : ''
            }`}
            onClick={() => onSelect(index)}
          >
            <span>{String.fromCharCode(65 + index)}.</span>
            {option}
          </button>
        ))}
      </div>
    </section>
  );
}