// Owner: Dev A (א)

import { request } from './client.js';

export const register = (form) => request('/auth/register', { method: 'POST', body: form });
export const login = (form) => request('/auth/login', { method: 'POST', body: form });
export const getMe = () => request('/auth/me');
