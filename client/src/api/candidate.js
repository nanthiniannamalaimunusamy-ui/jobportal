import { http } from './http';

export const candidateApi = {
  overview: () => http.get('/candidate/overview').then((response) => response.data),
  jobs: (params) => http.get('/candidate/jobs', { params }).then((response) => response.data),
  bookmarks: () => http.get('/candidate/bookmarks').then((response) => response.data),
  toggleBookmark: (jobId) => http.post(`/candidate/bookmarks/${jobId}`).then((response) => response.data),
  applications: () => http.get('/candidate/applications').then((response) => response.data),
  apply: (payload) => http.post('/candidate/applications', payload).then((response) => response.data),
  withdrawApplication: (applicationId) => http.patch(`/candidate/applications/${applicationId}/withdraw`).then((response) => response.data),
  resumes: () => http.get('/candidate/resumes').then((response) => response.data),
  uploadResume: (formData) =>
    http.post('/candidate/resumes/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }).then((response) => response.data),
  setPrimaryResume: (resumeId) => http.patch(`/candidate/resumes/${resumeId}/primary`).then((response) => response.data),
  deleteResume: (resumeId) => http.delete(`/candidate/resumes/${resumeId}`).then((response) => response.data),
  notifications: () => http.get('/candidate/notifications').then((response) => response.data),
  markNotificationRead: (notificationId) => http.patch(`/candidate/notifications/${notificationId}/read`).then((response) => response.data),
  employerProfile: (userId) => http.get(`/candidate/employers/${userId}`).then((response) => response.data)
};
