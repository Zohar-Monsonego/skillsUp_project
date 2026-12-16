// Owner: Dev A (א)

import { request } from './client.js';

export const getAnalytics = (programId) => request(`/programs/${programId}/analytics`);
export const getStudentReport = (programId, studentId) =>
  request(`/programs/${programId}/students/${studentId}`);
