import api from './axios';

export const registerRequest = (name, email, password) =>
  api.post('/auth/register', { name, email, password }).then((res) => res.data);

export const loginRequest = (email, password) =>
  api.post('/auth/login', { email, password }).then((res) => res.data);

export const logoutRequest = () => api.post('/auth/logout').then((res) => res.data);

export const meRequest = () => api.get('/auth/me').then((res) => res.data);
