// // Owner: Dev D (ד)

// import { request } from './client.js';

// // type: 'general' (whole course) or 'focused' (one skill, with skillId)
// export const startQuiz = ({ programId, type, skillId }) =>
//   request('/quizzes/start', { method: 'POST', body: { programId, type, skillId } });

// // answers: [{ questionId, selected }]
// export const submitQuiz = ({ programId, type, answers }) =>
//   request('/quizzes/submit', { method: 'POST', body: { programId, type, answers } });

// Owner: Dev D (ד)

import { request } from './client.js';

// type: 'general' (whole course, no ids), 'topic' (one topic, with topicId)
// or 'focused' (one skill, with skillId). An id that is undefined is not sent.
export const startQuiz = ({ programId, type, topicId, skillId }) =>
  request('/quizzes/start', {
    method: 'POST',
    body: { programId, type, topicId, skillId },
  });

// answers: [{ questionId, selected }]
export const submitQuiz = ({ programId, type, topicId, skillId, answers }) =>
  request('/quizzes/submit', {
    method: 'POST',
    body: { programId, type, topicId, skillId, answers },
  });

// Practice mode: checks one answer right away -> { isCorrect, correctAnswer }. Saves nothing.
export const checkAnswer = ({ programId, questionId, selected }) =>
  request('/quizzes/check', {
    method: 'POST',
    body: { programId, questionId, selected },
  });
