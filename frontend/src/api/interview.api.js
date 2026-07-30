import api from './axios';

export const startInterviewRequest = (resumeFile, jobDescription) => {
  const formData = new FormData();
  formData.append('resume', resumeFile);
  formData.append('jobDescription', jobDescription);

  return api
    .post('/interview/start', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    .then((res) => res.data);
};

export const submitAnswerRequest = (sessionId, questionId, answer) =>
  api
    .post(`/interview/${sessionId}/answer`, { questionId, answer })
    .then((res) => res.data);

export const getSessionRequest = (sessionId) =>
  api.get(`/interview/${sessionId}`).then((res) => res.data);

export const getHistoryRequest = () => api.get('/interview/history').then((res) => res.data);

export const deleteSessionRequest = (sessionId) =>
  api.delete(`/interview/${sessionId}`).then((res) => res.data);

export const getReportRequest = (sessionId) =>
  api.get(`/report/${sessionId}`).then((res) => res.data);
