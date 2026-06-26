import { http } from './http';

export const employerApi = {
  overview: () => http.get('/employer/overview').then((response) => response.data),
  jobs: (params) => http.get('/employer/jobs', { params }).then((response) => response.data),
  createJob: (payload) => http.post('/employer/jobs', payload).then((response) => response.data),
  updateJob: (jobId, payload) => http.put(`/employer/jobs/${jobId}`, payload).then((response) => response.data),
  publishJob: (jobId) => http.patch(`/employer/jobs/${jobId}/publish`).then((response) => response.data),
  closeJob: (jobId) => http.patch(`/employer/jobs/${jobId}/close`).then((response) => response.data),
  deleteJob: (jobId) => http.delete(`/employer/jobs/${jobId}`).then((response) => response.data),
  applications: (params) => http.get('/employer/applications', { params }).then((response) => response.data),
  getApplication: (applicationId) => http.get(`/employer/applications/${applicationId}`).then((response) => response.data),
  updateApplicationStatus: (applicationId, payload) => http.patch(`/employer/applications/${applicationId}/status`, payload).then((response) => response.data),
  interviews: (params) => http.get('/employer/interviews', { params }).then((response) => response.data),
  scheduleInterview: (payload) => http.post('/employer/interviews', payload).then((response) => response.data),
  rescheduleInterview: (interviewId, payload) => http.patch(`/employer/interviews/${interviewId}`, payload).then((response) => response.data),
  cancelInterview: (interviewId) => http.patch(`/employer/interviews/${interviewId}/cancel`).then((response) => response.data),
  notifications: () => http.get('/employer/notifications').then((response) => response.data),
  markNotificationRead: (notificationId) => http.patch(`/employer/notifications/${notificationId}/read`).then((response) => response.data)
};
