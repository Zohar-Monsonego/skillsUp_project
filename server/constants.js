// Shared by everyone: agree with the team before changing a value.
// Values that also exist in the client must be the same in client/src/constants.js.

export const ROLES = { TEACHER: 'teacher', STUDENT: 'student' };

// general = the whole course, topic = one topic, focused = one skill
export const QUIZ_TYPES = { GENERAL: 'general', TOPIC: 'topic', FOCUSED: 'focused' };
export const MAX_QUIZ_QUESTIONS = 10;
export const OPTIONS_PER_QUESTION = 4;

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
