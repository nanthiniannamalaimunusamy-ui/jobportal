import { http } from './http';

export const authApi = {
  register: (payload) => http.post('/auth/register', payload).then((response) => response.data),
  login: (payload) => http.post('/auth/login', payload).then((response) => response.data),
  logout: () => http.post('/auth/logout').then((response) => response.data),
  me: () => http.get('/auth/me').then((response) => response.data),
  refresh: () => http.post('/auth/refresh').then((response) => response.data),
  verifyEmail: (payload) => http.post('/auth/verify-email', payload).then((response) => response.data),
  resendVerification: (payload) => http.post('/auth/resend-verification', payload).then((response) => response.data),
  forgotPassword: (payload) => http.post('/auth/forgot-password', payload).then((response) => response.data),
  resetPassword: (payload) => http.post('/auth/reset-password', payload).then((response) => response.data),
  changePassword: (payload) => http.put('/auth/change-password', payload).then((response) => response.data),
  updateProfile: (payload) => http.put('/auth/profile', payload).then((response) => response.data)
};
