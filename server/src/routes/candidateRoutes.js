import { body } from 'express-validator';
import { candidateService } from '../services/candidateService.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireAuth, allowRoles } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { resumeUpload } from '../middleware/upload.js';
import { validateObjectId } from '../middleware/validateObjectId.js';
import { Router } from 'express';

const router = Router();

router.use(requireAuth, allowRoles('candidate', 'admin'));

router.get('/overview', asyncHandler(async (request, response) => {
  const data = await candidateService.getOverview(request.user._id);
  response.status(200).json(new ApiResponse(200, 'Candidate overview loaded', data));
}));

router.get('/jobs', asyncHandler(async (request, response) => {
  const data = await candidateService.listJobs(request.user._id, request.query);
  response.status(200).json(new ApiResponse(200, 'Jobs loaded', data));
}));

router.get('/bookmarks', asyncHandler(async (request, response) => {
  const data = await candidateService.listBookmarks(request.user._id);
  response.status(200).json(new ApiResponse(200, 'Saved jobs loaded', data));
}));

router.post('/bookmarks/:jobId', validateObjectId('jobId'), asyncHandler(async (request, response) => {
  const data = await candidateService.toggleBookmark(request.user._id, request.params.jobId);
  response.status(200).json(new ApiResponse(200, data.bookmarked ? 'Job bookmarked' : 'Bookmark removed', data));
}));

router.delete('/bookmarks/:jobId', validateObjectId('jobId'), asyncHandler(async (request, response) => {
  const data = await candidateService.toggleBookmark(request.user._id, request.params.jobId);
  response.status(200).json(new ApiResponse(200, data.bookmarked ? 'Job bookmarked' : 'Bookmark removed', data));
}));

router.get('/applications', asyncHandler(async (request, response) => {
  const data = await candidateService.listApplications(request.user._id);
  response.status(200).json(new ApiResponse(200, 'Applications loaded', data));
}));

router.post(
  '/applications',
  body('jobId').notEmpty().withMessage('Job is required'),
  body('coverLetter').optional().isString(),
  body('resumeId').optional().isMongoId(),
  validateRequest,
  asyncHandler(async (request, response) => {
    const data = await candidateService.applyToJob({
      user: request.user,
      jobId: request.body.jobId,
      resumeId: request.body.resumeId,
      coverLetter: request.body.coverLetter || ''
    });
    response.status(201).json(new ApiResponse(201, 'Application submitted', data));
  })
);

router.patch('/applications/:applicationId/withdraw', validateObjectId('applicationId'), asyncHandler(async (request, response) => {
  const data = await candidateService.withdrawApplication({ userId: request.user._id, applicationId: request.params.applicationId });
  response.status(200).json(new ApiResponse(200, 'Application withdrawn', data));
}));

router.get('/resumes', asyncHandler(async (request, response) => {
  const data = await candidateService.listResumes(request.user._id);
  response.status(200).json(new ApiResponse(200, 'Resumes loaded', data));
}));

router.post('/resumes/upload', resumeUpload.single('resume'), body('isPrimary').optional().isBoolean(), asyncHandler(async (request, response) => {
  const data = await candidateService.uploadResume({ userId: request.user._id, file: request.file, body: request.body });
  response.status(201).json(new ApiResponse(201, 'Resume uploaded', data));
}));

router.patch('/resumes/:resumeId/primary', validateObjectId('resumeId'), asyncHandler(async (request, response) => {
  const data = await candidateService.setPrimaryResume({ userId: request.user._id, resumeId: request.params.resumeId });
  response.status(200).json(new ApiResponse(200, 'Primary resume updated', data));
}));

router.delete('/resumes/:resumeId', validateObjectId('resumeId'), asyncHandler(async (request, response) => {
  await candidateService.deleteResume({ userId: request.user._id, resumeId: request.params.resumeId });
  response.status(200).json(new ApiResponse(200, 'Resume deleted'));
}));

router.get('/notifications', asyncHandler(async (request, response) => {
  const data = await candidateService.listNotifications(request.user._id);
  response.status(200).json(new ApiResponse(200, 'Notifications loaded', data));
}));

router.patch('/notifications/:notificationId/read', validateObjectId('notificationId'), asyncHandler(async (request, response) => {
  const data = await candidateService.markNotificationRead({ userId: request.user._id, notificationId: request.params.notificationId });
  response.status(200).json(new ApiResponse(200, 'Notification marked read', data));
}));

router.get('/employers/:userId', validateObjectId('userId'), asyncHandler(async (request, response) => {
  const data = await candidateService.getEmployerProfile(request.params.userId);
  response.status(200).json(new ApiResponse(200, 'Employer profile loaded', data));
}));

export default router;
