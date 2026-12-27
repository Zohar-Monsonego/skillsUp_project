// Owner: Dev D

import { useState, useRef } from 'react';
import Results from './Results.jsx';
import { useParams, useSearchParams, useNavigate } from 'react-router';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { startQuiz, submitQuiz, checkAnswer } from '../../api/quizzes.api.js';

import { PATHS, QUIZ_TYPES, QUERY_KEYS } from '../../constants.js';
import { useAssistant } from '../../context/AssistantContext.jsx';

import Question from './Question.jsx';
import styles from './QuizPage.module.css';

const QUIZ_TITLES = {
  [QUIZ_TYPES.GENERAL]: 'Course Quiz',
  [QUIZ_TYPES.TOPIC]: 'Topic Practice',
  [QUIZ_TYPES.FOCUSED]: 'Focused Practice',
};

// An id from the server: 24 hex characters
const ID_PATTERN = /^[0-9a-f]{24}$/i;

// Reads the quiz type from the address:
// no parameter -> general, ?topic=<topicId> -> topic, ?skill=<skillId> -> focused.
// A parameter that is there but empty or not valid is an error, not a general quiz.
function readQuizTarget(searchParams) {
  const hasTopic = searchParams.has('topic');
  const hasSkill = searchParams.has('skill');

  if (hasTopic && hasSkill) {
    return { error: 'This link has both a topic and a skill. Choose one of them to practice.' };
  }

  if (hasTopic) {
    const topicId = searchParams.get('topic');
    if (!ID_PATTERN.test(topicId)) {
      return {
        error: topicId ? 'This topic link is not valid.' : 'This link is missing the topic.',
      };
    }
    return { type: QUIZ_TYPES.TOPIC, topicId };
  }

  if (hasSkill) {
    const skillId = searchParams.get('skill');
    if (!ID_PATTERN.test(skillId)) {
      return {
        error: skillId ? 'This skill link is not valid.' : 'This link is missing the skill.',
      };
    }
    return { type: QUIZ_TYPES.FOCUSED, skillId };
  }

  return { type: QUIZ_TYPES.GENERAL };
}

export default function QuizPage() {
  const [attempt, setAttempt] = useState(0);
  const { programId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const { type, topicId, skillId, error } = readQuizTarget(searchParams);

  if (error) {
    return (
      <main className="page">
        <p role="alert">{error}</p>
        <button onClick={() => navigate(PATHS.student)}>Back to Dashboard</button>
      </main>
    );
  }

  return (
    <QuizSession
      key={`${programId}:${type}:${topicId || ''}:${skillId || ''}:${attempt}`}
      programId={programId}
      type={type}
      topicId={topicId}
      skillId={skillId}
      attempt={attempt}
      onPracticeAgain={() => setAttempt((prev) => prev + 1)}
    />
  );
}

function QuizSession({ programId, type, topicId, skillId, attempt, onPracticeAgain }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // States
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  // Practice (a topic quiz): the student sees right away if each answer is right.
  // { [questionId]: { isCorrect, correctAnswer } }, and the answer is locked once it is there.
  const isPractice = type === QUIZ_TYPES.TOPIC;
  const [feedback, setFeedback] = useState({});

  const submitLock = useRef(false);

  // No AI tutor while answering. After the quiz is sent, it helps with the results:
  // the server already has the new scores, so it knows the weak skills.
  useAssistant(
    result
      ? {
          programId,
          suggestions: [
            'Explain my weakest skill in simple words',
            'Give me a practice question for my weakest skill',
            'What should I practise next?',
          ],
        }
      : null,
  );

  // Load quiz questions
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ['quiz', programId, type, topicId, skillId, attempt],

    queryFn: () =>
      startQuiz({
        programId,
        type,
        topicId: topicId || undefined,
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
      // The student home page shows the new scores when the student goes back
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dashboard });
    },

    onError: () => {
      submitLock.current = false;
    },
  });

  // Practice: checks one answer as soon as it is picked
  const checkMutation = useMutation({
    mutationFn: checkAnswer,
    retry: false,
    onSuccess: (data, { questionId }) => {
      setFeedback((prev) => ({ ...prev, [questionId]: data }));
    },
    onError: (_error, { questionId }) => {
      // Let the student pick again
      setAnswers((prev) => {
        const next = { ...prev };
        delete next[questionId];
        return next;
      });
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

        <button onClick={() => navigate(PATHS.student)}>Back to Dashboard</button>
      </main>
    );
  }

  // Temporary results screen
  if (result) {
    return (
      <main className="page">
        <Results
          result={result}
          programId={programId}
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

  const currentFeedback = feedback[currentQuestion._id];

  const checking =
    checkMutation.isPending && checkMutation.variables?.questionId === currentQuestion._id;

  // In practice, the student moves on only after seeing whether the answer was right
  const canGoOn = isPractice ? Boolean(currentFeedback) : selected !== undefined;

  const allChecked = !isPractice || Object.keys(feedback).length === questions.length;

  const isLastQuestion = currentIndex === questions.length - 1;

  const answeredCount = Object.keys(answers).length;

  const progress = (answeredCount / questions.length) * 100;

  // Save selected answer
  function handleSelect(index) {
    if (submitLock.current) return;

    // Practice: one try per question, then the answer is checked and locked
    if (isPractice) {
      if (currentFeedback || checking) return;
      checkMutation.mutate({ programId, questionId: currentQuestion._id, selected: index });
    }

    setAnswers((prev) => ({
      ...prev,
      [currentQuestion._id]: index,
    }));
  }

  // Navigate to next question
  function handleNext() {
    if (submitLock.current) return;
    if (!canGoOn) return;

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
      !allChecked ||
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
      topicId: topicId || undefined,
      skillId: skillId || undefined,
      answers: formattedAnswers,
    });
  }

  return (
    <main className={`page ${styles.root}`}>
      <header className={styles.header}>
        <button disabled={submitMutation.isPending} onClick={() => navigate(PATHS.student)}>
          Back to Dashboard
        </button>

        <h1>{QUIZ_TITLES[type]}</h1>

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

      {isPractice && (
        <p className={styles.progressText}>Pick an answer to see right away if it is correct.</p>
      )}

      <Question
        question={currentQuestion}
        selected={selected}
        onSelect={handleSelect}
        feedback={isPractice ? currentFeedback : undefined}
        checking={checking}
        programId={programId}
      />

      {checkMutation.isError && !currentFeedback && (
        <p role="alert" className="message message-error">
          {checkMutation.error.message}
        </p>
      )}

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
            disabled={answeredCount !== questions.length || !allChecked || submitMutation.isPending}
            onClick={handleSubmit}
          >
            {submitMutation.isPending
              ? 'Submitting...'
              : isPractice
                ? 'Finish practice'
                : 'Submit Quiz'}
          </button>
        ) : (
          <button disabled={!canGoOn || submitMutation.isPending} onClick={handleNext}>
            Next Question
          </button>
        )}
      </div>
    </main>
  );
}
