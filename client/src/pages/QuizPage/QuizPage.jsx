// Owner: Dev D (ד)

import Question from './Question.jsx';
import Results from './Results.jsx';
import MistakeReview from './MistakeReview.jsx';
import styles from './QuizPage.module.css';

// TODO: replace this with the real page. For now it only shows that its parts load.
export default function QuizPage() {
  return (
    <main className={`page ${styles.root}`}>
      <h1>Quiz</h1>
      <Question />
      <Results />
      <MistakeReview />
    </main>
  );
}
