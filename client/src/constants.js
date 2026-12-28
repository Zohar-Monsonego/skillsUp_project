// Shared by everyone: agree with the team before changing a value.
// Values that also exist on the server must be the same in server/constants.js.

export const ROLES = { TEACHER: 'teacher', STUDENT: 'student' };

// Links between pages. Use these and not a typed address.
export const PATHS = {
  auth: '/',
  privacy: '/privacy',
  teacher: '/teacher',
  newProgram: '/teacher/programs/new',
  editProgram: (id) => `/teacher/programs/${id}/edit`,
  student: '/student',
  quiz: (programId) => `/student/quiz/${programId}`,
  focusedQuiz: (programId, skillId) => `/student/quiz/${programId}?skill=${skillId}`,
  topicQuiz: (programId, topicId) => `/student/quiz/${programId}?topic=${topicId}`,
};

export const HOME_BY_ROLE = {
  [ROLES.TEACHER]: PATHS.teacher,
  [ROLES.STUDENT]: PATHS.student,
};

// The name under which the token is kept in localStorage
export const TOKEN_KEY = 'skillsup-token';

// general = the whole course, topic = one topic, focused = one skill
export const QUIZ_TYPES = { GENERAL: 'general', TOPIC: 'topic', FOCUSED: 'focused' };
// A topic or focused practice: up to 10 questions. A course quiz: 60% of the questions, at least 10
export const MAX_QUIZ_QUESTIONS = 10;
export const OPTIONS_PER_QUESTION = 4;
export const DEFAULT_TARGET_SCORE = 80;

// The languages a question's code may be in: the key is what the server keeps
// (server/constants.js CODE_LANGUAGES), the value is what the page shows
export const CODE_LANGUAGES = {
  python: 'Python',
  javascript: 'JavaScript',
  java: 'Java',
  csharp: 'C#',
  sql: 'SQL',
};
export const DEFAULT_CODE_LANGUAGE = 'python';

// The server returns the key, for example 'practice'. The text and color come from here.
export const SKILL_STATUS = {
  achieved: { label: 'Achieved', color: 'var(--color-achieved)' },
  practice: { label: 'Needs practice', color: 'var(--color-practice)' },
  reinforcement: { label: 'Needs reinforcement', color: 'var(--color-reinforcement)' },
  'not-tested': { label: 'Not tested', color: 'var(--color-not-tested)' },
};

// Colors for Recharts: <Bar fill={CHART_COLORS.bar} />
export const CHART_COLORS = {
  bar: 'var(--color-turquoise-dark)',
  weakest: 'var(--color-primary)',
  grid: 'var(--color-border)',
  text: 'var(--color-text-muted)',
};

// TanStack Query keys. The same data must have the same key on every page.
// Example: after a quiz, invalidate QUERY_KEYS.dashboard and the student home page is updated.
export const QUERY_KEYS = {
  me: ['me'],
  programs: ['programs'],
  program: (id) => ['programs', id],
  topicQuestions: (programId, topicId) => ['programs', programId, 'topics', topicId, 'questions'],
  analytics: (programId) => ['programs', programId, 'analytics'],
  studentReport: (programId, studentId) => ['programs', programId, 'students', studentId],
  dashboard: ['dashboard'],
  chat: (programId) => ['chat', programId],
};

// A score is a whole number, or null when there are no answers yet
export const formatScore = (score) =>
  score === null || score === undefined ? SKILL_STATUS['not-tested'].label : `${score}%`;
