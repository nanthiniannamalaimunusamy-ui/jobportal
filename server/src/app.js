import cors from 'cors';
import cookieParser from 'cookie-parser';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/authRoutes.js';
import candidateRoutes from './routes/candidateRoutes.js';
import employerRoutes from './routes/employerRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import candidateProfileRoutes from './routes/candidateProfileRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import companyRoutes from './routes/companyRoutes.js';
import employerProfileRoutes from './routes/employerProfileRoutes.js';
import interviewRoutes from './routes/interviewRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import resumeRoutes from './routes/resumeRoutes.js';
import skillRoutes from './routes/skillRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { env } from './config/env.js';

export const createApp = () => {
  const app = express();
  const currentDir = path.dirname(fileURLToPath(import.meta.url));

  app.use(helmet());
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 200,
      standardHeaders: true,
      legacyHeaders: false
    })
  );
  app.use(
    cors({
      origin: env.clientUrl,
      credentials: true
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
  app.use('/uploads', express.static(path.resolve(currentDir, '../../uploads')));

  app.get('/api/health', (request, response) => {
    response.status(200).json({ success: true, message: 'Job Portal API is healthy' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/candidate', candidateRoutes);
  app.use('/api/employer', employerRoutes);
  app.use('/api/categories', categoryRoutes);
  app.use('/api/skills', skillRoutes);
  app.use('/api/companies', companyRoutes);
  app.use('/api/jobs', jobRoutes);
  app.use('/api/applications', applicationRoutes);
  app.use('/api/resumes', resumeRoutes);
  app.use('/api/interviews', interviewRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/reviews', reviewRoutes);
  app.use('/api/candidate-profiles', candidateProfileRoutes);
  app.use('/api/employer-profiles', employerProfileRoutes);
  app.use('/api/admins', adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
