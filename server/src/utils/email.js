import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

const hasSmtpConfig = Boolean(env.smtpHost && env.smtpUser && env.smtpPass);

const transporter = hasSmtpConfig
  ? nodemailer.createTransport({
      host: env.smtpHost,
      port: Number(env.smtpPort || 587),
      secure: Number(env.smtpPort || 587) === 465,
      auth: {
        user: env.smtpUser,
        pass: env.smtpPass
      }
    })
  : null;

export const sendEmail = async ({ to, subject, html }) => {
  if (!transporter) {
    console.info(`[email:${subject}] To: ${to}`);
    return { skipped: true };
  }

  return transporter.sendMail({
    from: env.emailFrom,
    to,
    subject,
    html
  });
};
