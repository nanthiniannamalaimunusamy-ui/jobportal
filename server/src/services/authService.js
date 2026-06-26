import bcrypt from 'bcrypt';
import { ApiError } from '../utils/ApiError.js';
import { createSecureToken, hashToken, signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/token.js';
import { env } from '../config/env.js';
import { sendEmail } from '../utils/email.js';
import { userRepository } from '../repositories/userRepository.js';

const safeUser = (user) => {
  const data = user.toObject ? user.toObject() : { ...user };
  delete data.passwordHash;
  delete data.refreshTokenHash;
  delete data.emailVerificationTokenHash;
  delete data.passwordResetTokenHash;
  return data;
};

const cookieBaseOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: env.nodeEnv === 'production'
};

const accessCookieOptions = {
  ...cookieBaseOptions,
  maxAge: 15 * 60 * 1000
};

const refreshCookieOptions = {
  ...cookieBaseOptions,
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/api/auth/refresh'
};

const issueTokens = async (user) => {
  const payload = { sub: user._id.toString(), role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  user.refreshTokenHash = hashToken(refreshToken);
  await userRepository.save(user);
  return { accessToken, refreshToken };
};

const sendVerificationEmail = async (user, token) => {
  const verificationUrl = `${env.clientUrl}/verify-email?email=${encodeURIComponent(user.email)}&token=${encodeURIComponent(token)}`;

  await sendEmail({
    to: user.email,
    subject: 'Verify your Job Portal account',
    html: `<p>Hello ${user.firstName},</p><p>Verify your account by clicking <a href="${verificationUrl}">this link</a>.</p><p>This link expires in 24 hours.</p>`
  });
};

const sendResetEmail = async (user, token) => {
  const resetUrl = `${env.clientUrl}/reset-password?email=${encodeURIComponent(user.email)}&token=${encodeURIComponent(token)}`;

  await sendEmail({
    to: user.email,
    subject: 'Reset your Job Portal password',
    html: `<p>Hello ${user.firstName},</p><p>Reset your password by clicking <a href="${resetUrl}">this link</a>.</p><p>This link expires in 1 hour.</p>`
  });
};

export const authService = {
  register: async ({ firstName, lastName, email, password, role = 'candidate' }) => {
    const existingUser = await userRepository.findByEmail(email);
    if (existingUser) {
      throw new ApiError(409, 'User already exists');
    }

    const verificationToken = createSecureToken();
    const passwordHash = await bcrypt.hash(password, 12);

    const user = await userRepository.create({
      firstName,
      lastName,
      email,
      passwordHash,
      role,
      emailVerificationTokenHash: hashToken(verificationToken),
      emailVerificationTokenExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    });

    await sendVerificationEmail(user, verificationToken);

    return safeUser(user);
  },

  login: async ({ email, password }) => {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw new ApiError(401, 'Invalid email or password');
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new ApiError(401, 'Invalid email or password');
    }

    if (!user.isEmailVerified) {
      throw new ApiError(403, 'Please verify your email address before signing in');
    }

    user.lastLoginAt = new Date();
    const tokens = await issueTokens(user);

    return { user: safeUser(user), ...tokens };
  },

  refresh: async ({ refreshToken }) => {
    if (!refreshToken) {
      throw new ApiError(401, 'Refresh token missing');
    }

    const decoded = verifyRefreshToken(refreshToken);
    const user = await userRepository.findById(decoded.sub);
    if (!user || !user.refreshTokenHash || user.refreshTokenHash !== hashToken(refreshToken)) {
      throw new ApiError(401, 'Invalid refresh token');
    }

    const tokens = await issueTokens(user);
    return { user: safeUser(user), ...tokens };
  },

  logout: async ({ user }) => {
    user.refreshTokenHash = '';
    await userRepository.save(user);
    return true;
  },

  verifyEmail: async ({ email, token }) => {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    if (user.isEmailVerified) {
      return safeUser(user);
    }

    if (!user.emailVerificationTokenHash || user.emailVerificationTokenHash !== hashToken(token) || !user.emailVerificationTokenExpiresAt || user.emailVerificationTokenExpiresAt.getTime() < Date.now()) {
      throw new ApiError(400, 'Invalid or expired verification token');
    }

    user.isEmailVerified = true;
    user.emailVerificationTokenHash = '';
    user.emailVerificationTokenExpiresAt = null;
    await userRepository.save(user);

    return safeUser(user);
  },

  resendVerification: async ({ email }) => {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    if (user.isEmailVerified) {
      throw new ApiError(400, 'Email already verified');
    }

    const verificationToken = createSecureToken();
    user.emailVerificationTokenHash = hashToken(verificationToken);
    user.emailVerificationTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await userRepository.save(user);
    await sendVerificationEmail(user, verificationToken);

    return true;
  },

  forgotPassword: async ({ email }) => {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      return true;
    }

    const resetToken = createSecureToken();
    user.passwordResetTokenHash = hashToken(resetToken);
    user.passwordResetTokenExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await userRepository.save(user);
    await sendResetEmail(user, resetToken);

    return true;
  },

  resetPassword: async ({ email, token, password }) => {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    if (!user.passwordResetTokenHash || user.passwordResetTokenHash !== hashToken(token) || !user.passwordResetTokenExpiresAt || user.passwordResetTokenExpiresAt.getTime() < Date.now()) {
      throw new ApiError(400, 'Invalid or expired reset token');
    }

    user.passwordHash = await bcrypt.hash(password, 12);
    user.passwordResetTokenHash = '';
    user.passwordResetTokenExpiresAt = null;
    await userRepository.save(user);

    return safeUser(user);
  },

  changePassword: async ({ user, currentPassword, newPassword }) => {
    const isValid = await user.comparePassword(currentPassword);
    if (!isValid) {
      throw new ApiError(400, 'Current password is incorrect');
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await userRepository.save(user);

    return safeUser(user);
  },

  getProfile: async ({ user }) => safeUser(user),

  updateProfile: async ({ user, updates }) => {
    const allowedFields = ['firstName', 'lastName', 'phone', 'avatarUrl', 'profile'];

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(updates, field)) {
        user[field] = updates[field];
      }
    }

    await userRepository.save(user);
    return safeUser(user);
  },

  setAuthCookies: ({ response, accessToken, refreshToken }) => {
    response.cookie('accessToken', accessToken, accessCookieOptions);
    response.cookie('refreshToken', refreshToken, refreshCookieOptions);
  },

  clearAuthCookies: (response) => {
    response.clearCookie('accessToken', { ...cookieBaseOptions, path: '/' });
    response.clearCookie('refreshToken', { ...cookieBaseOptions, path: '/api/auth/refresh' });
  }
};
