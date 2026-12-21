// Owner: Dev D (ד)

import { useState } from 'react';
import {
  useParams,
  useSearchParams,
  useNavigate
} from 'react-router';

import { useQuery } from '@tanstack/react-query';

import { startQuiz } from '../../api/quizzes.api.js';
import { PATHS } from '../../constants.js';

import Question from './Question.jsx';
import styles from './QuizPage.module.css';

export default function QuizPage() {
  const { programId } = useParams();
  const [searchParams] = useSearchParams();

  const skillId = searchParams.get('skill');
  const type = skillId ? 'focused' : 'general';

  return (
    <QuizSession
      key={`${programId}:${type}:${skillId || ''}`}
      programId={programId}
      type={type}
      skillId={skillId}
    />
  );
}

function QuizSession({ programId, type, skillId }) {
  const navigate = useNavigate();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});

  // Load quiz questions
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ['quiz', programId, type, skillId],

    queryFn: () =>
      startQuiz({
        programId,
        type,
        skillId: skillId || undefined
      }),

    staleTime: Infinity,
    gcTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false
  });

  if (isPending) {
    return <main className="page">Loading quiz...</main>;
  }

  if (isError) {
    return (
      <main className="page">
        <p>{error.message}</p>
        <button onClick={() => refetch()}>
          Try Again
        </button>
      </main>
    );
  }

  const questions = data?.questions || [];

  if (questions.length === 0) {
    return <main className="page">No questions available.</main>;
  }

  const currentQuestion = questions[currentIndex];

  const selected = answers[currentQuestion._id];

  const isLastQuestion =
    currentIndex === questions.length - 1;

  const answeredCount = Object.keys(answers).length;

  const progress =
    (answeredCount / questions.length) * 100;

  // Save selected answer
  function handleSelect(index) {
    setAnswers(prev => ({
      ...prev,
      [currentQuestion._id]: index
    }));
  }

  // Navigate to next question
  function handleNext() {
    if (selected === undefined) return;

    if (!isLastQuestion) {
      setCurrentIndex(prev => prev + 1);
    }
  }

  // Navigate to previous question
  function handlePrevious() {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  }

  return (
    <main className={`page ${styles.root}`}>

      <header className={styles.header}>
        <button onClick={() => navigate(PATHS.student)}>
          Back to Dashboard
        </button>

        <h1>
          {type === 'focused'
            ? 'Focused Practice'
            : 'General Quiz'}
        </h1>

        <p>
          Question {currentIndex + 1} of {questions.length}
        </p>
      </header>

      <div className={styles.progressTrack}>
        <div
          className={styles.progressFill}
          style={{ width: `${progress}%` }}
        />
      </div>

      <p className={styles.progressText}>
        {answeredCount} / {questions.length} answered
      </p>

      <Question
        question={currentQuestion}
        selected={selected}
        onSelect={handleSelect}
      />

      <div className={styles.navigation}>

        <button
          disabled={currentIndex === 0}
          onClick={handlePrevious}
        >
          Previous
        </button>

        {isLastQuestion ? (
          <button disabled>
            Submit Quiz
          </button>
        ) : (
          <button
            disabled={selected === undefined}
            onClick={handleNext}
          >
            Next Question
          </button>
        )}

      </div>
    </main>
  );
}