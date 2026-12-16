// Owner: Dev C (ג)

import { request } from './client.js';

export const joinProgram = (joinCode) =>
  request('/student/join', { method: 'POST', body: { joinCode } });
export const getDashboard = () => request('/student/dashboard');
