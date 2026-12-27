// Shared by everyone: agree with the team before changing a value.
// Values that also exist in the client must be the same in client/src/constants.js.

export const ROLES = { TEACHER: 'teacher', STUDENT: 'student' };

// general = the whole course, topic = one topic, focused = one skill
export const QUIZ_TYPES = { GENERAL: 'general', TOPIC: 'topic', FOCUSED: 'focused' };
// A topic or focused practice: up to 10 questions
export const MAX_QUIZ_QUESTIONS = 10;
// A quiz on the whole course: 60% of the course's questions, at least 10
// (or all of them, when the course has fewer than 10)
export const GENERAL_QUIZ_SHARE = 0.6;
export const MIN_GENERAL_QUIZ_QUESTIONS = 10;
export const OPTIONS_PER_QUESTION = 4;

// A question may show a code snippet under its text, in one of these languages
export const CODE_LANGUAGES = ['python', 'javascript', 'java', 'csharp', 'sql'];
// The longest code snippet (in characters) a question or an answer may hold
export const MAX_CODE_LENGTH = 4000;

export const DEFAULT_TARGET_SCORE = 80;
export const PRACTICE_MIN_SCORE = 60;

// ACHIEVED: from the program's target and up. PRACTICE: from 60 up to the target.
// REINFORCEMENT: below 60. NOT_TESTED: no answers yet.
export const SKILL_STATUS = {
  ACHIEVED: 'achieved',
  PRACTICE: 'practice',
  REINFORCEMENT: 'reinforcement',
  NOT_TESTED: 'not-tested',
};
