// How a question and its answers look to the student: text, then an optional code block.
// Short code inside text is written between backticks: "What does `f(3)` return?"
//   <QuestionText question={question} as="h3" />
//   <AnswerText text={question.options[i]} isCode={question.codeOptions?.[i]} />

import styles from './QuestionText.module.css';

const LANGUAGE_NAMES = {
  python: 'Python',
  javascript: 'JavaScript',
  java: 'Java',
  csharp: 'C#',
  sql: 'SQL',
};

// Text with `inline code`: every second piece between backticks is code
export function RichText({ text }) {
  return String(text)
    .split('`')
    .map((piece, index) =>
      index % 2 ? (
        <code key={index} className={styles.inline}>
          {piece}
        </code>
      ) : (
        piece
      ),
    );
}

// as: the heading tag, so each page keeps its own heading level and styles
export function QuestionText({ question, as: Heading = 'h2' }) {
  return (
    <>
      <Heading className={styles.text}>
        <RichText text={question.question} />
      </Heading>
      {question.code && (
        <figure className={styles.code}>
          {question.language && (
            <figcaption className={styles.language}>
              {LANGUAGE_NAMES[question.language] ?? question.language}
            </figcaption>
          )}
          <pre>
            <code>{question.code}</code>
          </pre>
        </figure>
      )}
    </>
  );
}

// A span, not a <pre>: answers sit inside buttons, which only allow inline content
export function AnswerText({ text, isCode = false }) {
  if (isCode) return <code className={styles.codeAnswer}>{text}</code>;
  return (
    <span className={styles.answer}>
      <RichText text={text} />
    </span>
  );
}

// True when one of the answers is code: then the answers get a full row each
export const hasCodeOptions = (question) => Boolean(question.codeOptions?.some(Boolean));
