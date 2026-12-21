// Owner: Dev D

import { useState, useRef } from 'react';
import Results from './Results.jsx';
import { useParams, useSearchParams, useNavigate } from 'react-router';

import { useQuery, useMutation } from '@tanstack/react-query';

import { startQuiz, submitQuiz } from '../../api/quizzes.api.js';

import { PATHS } from '../../constants.js';

import Question from './Question.jsx';
import styles from './QuizPage.module.css';

export default function QuizPage() {
  const [attempt, setAttempt] = useState(0);
  const { programId } = useParams();
  const [searchParams] = useSearchParams();

  const skillId = searchParams.get('skill');
  const type = skillId ? 'focused' : 'general';

  return (
    <QuizSession
      key={`${programId}:${type}:${skillId || ''}:${attempt}`}
      programId={programId}
      type={type}
      skillId={skillId}
      attempt={attempt}
      onPracticeAgain={() => setAttempt((prev) => prev + 1)}
    />
  );
}

function QuizSession({ programId, type, skillId, attempt, onPracticeAgain }) {
  const navigate = useNavigate();

  // States
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);

  const submitLock = useRef(false);

  // Load quiz questions
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ['quiz', programId, type, skillId, attempt],

    queryFn: () =>
      startQuiz({
        programId,
        type,
        skillId: skillId || undefined,
      }),

    staleTime: Infinity,
    gcTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
  });

  // Submit quiz
  const submitMutation = useMutation({
    mutationFn: submitQuiz,
    retry: false,

    onSuccess: (data) => {
      setResult(data);
    },

    onError: () => {
      submitLock.current = false;
    },
  });

  // Loading state
  if (isPending) {
    return <main className="page">Loading quiz...</main>;
  }

  // Error state
  if (isError) {
    return (
      <main className="page">
        <p>{error.message}</p>

        <button onClick={() => refetch()}>Try Again</button>
      </main>
    );
  }

  // Temporary results screen
  if (result) {
    return (
      <main className="page">
        <Results
          result={result}
          onBack={() => navigate(PATHS.student)}
          onPracticeAgain={onPracticeAgain}
        />
      </main>
    );
  }

  const questions = data?.questions || [];

  if (questions.length === 0) {
    return <main className="page">No questions available.</main>;
  }

  const currentQuestion = questions[currentIndex];

  const selected = answers[currentQuestion._id];

  const isLastQuestion = currentIndex === questions.length - 1;

  const answeredCount = Object.keys(answers).length;

  const progress = (answeredCount / questions.length) * 100;

  // Save selected answer
  function handleSelect(index) {
    if (submitLock.current) return;

    setAnswers((prev) => ({
      ...prev,
      [currentQuestion._id]: index,
    }));
  }

  // Navigate to next question
  function handleNext() {
    if (submitLock.current) return;
    if (selected === undefined) return;

    if (!isLastQuestion) {
      setCurrentIndex((prev) => prev + 1);
    }
  }

  // Navigate to previous question
  function handlePrevious() {
    if (submitLock.current) return;

    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  }

  // Submit quiz
  function handleSubmit() {
    if (
      answeredCount !== questions.length ||
      submitLock.current ||
      submitMutation.isPending ||
      result
    ) {
      return;
    }

    const formattedAnswers = Object.entries(answers).map(([questionId, selected]) => ({
      questionId,
      selected,
    }));

    submitLock.current = true;

    submitMutation.mutate({
      programId,
      type,
      answers: formattedAnswers,
    });
  }

  return (
    <main className={`page ${styles.root}`}>
      <header className={styles.header}>
        <button disabled={submitMutation.isPending} onClick={() => navigate(PATHS.student)}>
          Back to Dashboard
        </button>

        <h1>{type === 'focused' ? 'Focused Practice' : 'General Quiz'}</h1>

        <p>
          Question {currentIndex + 1} of {questions.length}
        </p>
      </header>

      <div className={styles.progressTrack}>
        <div className={styles.progressFill} style={{ width: `${progress}%` }} />
      </div>

      <p className={styles.progressText}>
        {answeredCount} / {questions.length} answered
      </p>

      <Question question={currentQuestion} selected={selected} onSelect={handleSelect} />

      {/* Submit error */}
      {submitMutation.isError && (
        <p role="alert" style={{ color: 'red' }}>
          {submitMutation.error.message}
        </p>
      )}

      <div className={styles.navigation}>
        <button disabled={currentIndex === 0 || submitMutation.isPending} onClick={handlePrevious}>
          Previous
        </button>

        {isLastQuestion ? (
          <button
            disabled={answeredCount !== questions.length || submitMutation.isPending}
            onClick={handleSubmit}
          >
            {submitMutation.isPending ? 'Submitting...' : 'Submit Quiz'}
          </button>
        ) : (
          <button
            disabled={selected === undefined || submitMutation.isPending}
            onClick={handleNext}
          >
            Next Question
          </button>
        )}
      </div>
    </main>
  );
}
