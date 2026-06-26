import { authService } from '../services/authService.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export const authController = {
  register: async (request, response) => {
    const user = await authService.register(request.body);
    response.status(201).json(new ApiResponse(201, 'Verification email sent', user));
  },

  login: async (request, response) => {
    const { user, accessToken, refreshToken } = await authService.login(request.body);
    authService.setAuthCookies({ response, accessToken, refreshToken });
    response.status(200).json(new ApiResponse(200, 'Logged in successfully', { user, accessToken }));
  },

  refresh: async (request, response) => {
    const refreshToken = request.cookies?.refreshToken || request.body.refreshToken;
    const { user, accessToken, refreshToken: nextRefreshToken } = await authService.refresh({ refreshToken });
    authService.setAuthCookies({ response, accessToken, refreshToken: nextRefreshToken });
    response.status(200).json(new ApiResponse(200, 'Token refreshed', { user, accessToken }));
  },

  logout: async (request, response) => {
    await authService.logout({ user: request.user });
    authService.clearAuthCookies(response);
    response.status(200).json(new ApiResponse(200, 'Logged out successfully'));
  },

  verifyEmail: async (request, response) => {
    const user = await authService.verifyEmail(request.body);
    response.status(200).json(new ApiResponse(200, 'Email verified successfully', user));
  },

  resendVerification: async (request, response) => {
    await authService.resendVerification(request.body);
    response.status(200).json(new ApiResponse(200, 'Verification email sent'));
  },

  forgotPassword: async (request, response) => {
    await authService.forgotPassword(request.body);
    response.status(200).json(new ApiResponse(200, 'Password reset email sent'));
  },

  resetPassword: async (request, response) => {
    const user = await authService.resetPassword(request.body);
    response.status(200).json(new ApiResponse(200, 'Password reset successfully', user));
  },

  changePassword: async (request, response) => {
    const user = await authService.changePassword({
      user: request.user,
      currentPassword: request.body.currentPassword,
      newPassword: request.body.newPassword
    });
    response.status(200).json(new ApiResponse(200, 'Password changed successfully', user));
  },

  me: async (request, response) => {
    const user = await authService.getProfile({ user: request.user });
    response.status(200).json(new ApiResponse(200, 'Profile loaded', user));
  },

  updateProfile: async (request, response) => {
    const user = await authService.updateProfile({ user: request.user, updates: request.body });
    response.status(200).json(new ApiResponse(200, 'Profile updated successfully', user));
  }
};
