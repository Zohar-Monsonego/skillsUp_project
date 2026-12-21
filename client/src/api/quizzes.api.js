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

export const startQuiz = ({ programId, type, skillId }) =>
  request('/quizzes/start', {
    method: 'POST',
    body: { programId, type, skillId }
  });

export const submitQuiz = ({ programId, type, answers }) =>
  request('/quizzes/submit', {
    method: 'POST',
    body: { programId, type, answers }
  });