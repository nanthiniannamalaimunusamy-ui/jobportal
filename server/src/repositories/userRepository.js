import { User } from '../models/User.js';

export const userRepository = {
  findByEmail: (email) => User.findOne({ email }).select('+passwordHash +refreshTokenHash +emailVerificationTokenHash +passwordResetTokenHash'),
  findById: (id) => User.findById(id).select('+passwordHash +refreshTokenHash +emailVerificationTokenHash +passwordResetTokenHash'),
  create: (payload) => User.create(payload),
  save: (user) => user.save(),
  findByVerificationToken: (tokenHash, email) => User.findOne({ email, emailVerificationTokenHash: tokenHash }),
  findByPasswordResetToken: (tokenHash, email) => User.findOne({ email, passwordResetTokenHash: tokenHash })
};
