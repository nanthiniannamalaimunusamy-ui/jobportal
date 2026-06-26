import dotenv from 'dotenv';

dotenv.config();

const required = (value, fallback = '') => value ?? fallback;

export const env = {
  nodeEnv: required(process.env.NODE_ENV, 'development'),
  port: Number(required(process.env.PORT, 5000)),
  mongoUri: required(process.env.MONGODB_URI, 'mongodb://127.0.0.1:27017/job_portal'),
  clientUrl: required(process.env.CLIENT_URL, 'http://localhost:5173'),
  jwtAccessSecret: required(process.env.JWT_ACCESS_SECRET, 'dev_access_secret'),
  jwtRefreshSecret: required(process.env.JWT_REFRESH_SECRET, 'dev_refresh_secret'),
  accessTokenExpiresIn: required(process.env.ACCESS_TOKEN_EXPIRES_IN, '15m'),
  refreshTokenExpiresIn: required(process.env.REFRESH_TOKEN_EXPIRES_IN, '7d'),
  emailFrom: required(process.env.EMAIL_FROM, 'Job Portal <no-reply@jobportal.com>'),
  smtpHost: process.env.SMTP_HOST,
  smtpPort: process.env.SMTP_PORT,
  smtpUser: process.env.SMTP_USER,
  smtpPass: process.env.SMTP_PASS,
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET
  },
  openaiApiKey: process.env.OPENAI_API_KEY
};
