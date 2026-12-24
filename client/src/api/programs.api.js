// Owner: Dev B (ב)

import { request } from './client.js';

export const getPrograms = () => request('/programs');
export const getProgram = (id) => request(`/programs/${id}`);
export const createProgram = (program) => request('/programs', { method: 'POST', body: program });
export const updateProgram = (id, program) =>
  request(`/programs/${id}`, { method: 'PUT', body: program });
// Deletes the program with its questions, results and files
export const deleteProgram = (id) => request(`/programs/${id}`, { method: 'DELETE' });

const uploadTo = (path, file) => {
  const form = new FormData();
  form.append('file', file);
  return request(path, { method: 'POST', body: form });
};

export const uploadPdf = (id, topicId, file) =>
  uploadTo(`/programs/${id}/topics/${topicId}/pdf`, file);
export const importQuestions = (id, topicId, file) =>
  uploadTo(`/programs/${id}/topics/${topicId}/questions`, file);
