import { body } from 'express-validator';
import { employerService } from '../services/employerService.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireAuth, allowRoles } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { validateObjectId } from '../middleware/validateObjectId.js';
import { Router } from 'express';

const router = Router();

router.use(requireAuth, allowRoles('employer', 'admin'));

router.get('/overview', asyncHandler(async (request, response) => {
  const data = await employerService.getOverview(request.user._id);
  response.status(200).json(new ApiResponse(200, 'Employer overview loaded', data));
}));

router.get('/jobs', asyncHandler(async (request, response) => {
  const data = await employerService.listJobs(request.user._id, request.query);
  response.status(200).json(new ApiResponse(200, 'Jobs loaded', data));
}));

router.post(
  '/jobs',
  body('title').trim().notEmpty().withMessage('Job title is required'),
  body('description').notEmpty().withMessage('Job description is required'),
  body('employmentType').optional().isIn(['full-time', 'part-time', 'contract', 'internship']),
  body('remoteType').optional().isIn(['onsite', 'remote', 'hybrid']),
  validateRequest,
  asyncHandler(async (request, response) => {
    const data = await employerService.createJob({ employer: request.user, body: request.body });
    response.status(201).json(new ApiResponse(201, 'Job created', data));
  })
);

router.put(
  '/jobs/:jobId',
  validateObjectId('jobId'),
  body('title').optional().trim().notEmpty().withMessage('Job title is required'),
  validateRequest,
  asyncHandler(async (request, response) => {
    const data = await employerService.updateJob({ employer: request.user, jobId: request.params.jobId, body: request.body });
    response.status(200).json(new ApiResponse(200, 'Job updated', data));
  })
);

router.patch('/jobs/:jobId/publish', validateObjectId('jobId'), asyncHandler(async (request, response) => {
  const data = await employerService.publishJob({ employer: request.user, jobId: request.params.jobId });
  response.status(200).json(new ApiResponse(200, 'Job published', data));
}));

router.patch('/jobs/:jobId/close', validateObjectId('jobId'), asyncHandler(async (request, response) => {
  const data = await employerService.closeJob({ employer: request.user, jobId: request.params.jobId });
  response.status(200).json(new ApiResponse(200, 'Job closed', data));
}));

router.delete('/jobs/:jobId', validateObjectId('jobId'), asyncHandler(async (request, response) => {
  await employerService.deleteJob({ employer: request.user, jobId: request.params.jobId });
  response.status(200).json(new ApiResponse(200, 'Job deleted'));
}));

router.get('/applications', asyncHandler(async (request, response) => {
  const data = await employerService.listApplications({ employer: request.user, query: request.query });
  response.status(200).json(new ApiResponse(200, 'Applications loaded', data));
}));

router.get('/applications/:applicationId', validateObjectId('applicationId'), asyncHandler(async (request, response) => {
  const data = await employerService.getApplication({ employer: request.user, applicationId: request.params.applicationId });
  response.status(200).json(new ApiResponse(200, 'Application loaded', data));
}));

router.patch(
  '/applications/:applicationId/status',
  validateObjectId('applicationId'),
  body('status').isIn(['applied', 'under_review', 'shortlisted', 'interview', 'offered', 'accepted', 'rejected']).withMessage('Invalid status'),
  body('note').optional().isString(),
  validateRequest,
  asyncHandler(async (request, response) => {
    const data = await employerService.updateApplicationStatus({
      employer: request.user,
      applicationId: request.params.applicationId,
      status: request.body.status,
      note: request.body.note
    });
    response.status(200).json(new ApiResponse(200, 'Application status updated', data));
  })
);

router.get('/interviews', asyncHandler(async (request, response) => {
  const data = await employerService.listInterviews({ employer: request.user, query: request.query });
  response.status(200).json(new ApiResponse(200, 'Interviews loaded', data));
}));

router.post(
  '/interviews',
  body('jobId').notEmpty().withMessage('Job is required'),
  body('applicationId').notEmpty().withMessage('Application is required'),
  body('scheduledAt').isISO8601().withMessage('Scheduled date is required'),
  body('mode').optional().isIn(['online', 'onsite', 'phone']),
  validateRequest,
  asyncHandler(async (request, response) => {
    const data = await employerService.scheduleInterview({
      employer: request.user,
      jobId: request.body.jobId,
      applicationId: request.body.applicationId,
      body: {
        scheduledAt: request.body.scheduledAt,
        mode: request.body.mode,
        meetingLink: request.body.meetingLink,
        location: request.body.location,
        notes: request.body.notes
      }
    });
    response.status(201).json(new ApiResponse(201, 'Interview scheduled', data));
  })
);

router.patch(
  '/interviews/:interviewId',
  validateObjectId('interviewId'),
  body('scheduledAt').optional().isISO8601(),
  body('mode').optional().isIn(['online', 'onsite', 'phone']),
  validateRequest,
  asyncHandler(async (request, response) => {
    const data = await employerService.rescheduleInterview({
      employer: request.user,
      interviewId: request.params.interviewId,
      body: request.body
    });
    response.status(200).json(new ApiResponse(200, 'Interview rescheduled', data));
  })
);

router.patch('/interviews/:interviewId/cancel', validateObjectId('interviewId'), asyncHandler(async (request, response) => {
  const data = await employerService.cancelInterview({ employer: request.user, interviewId: request.params.interviewId });
  response.status(200).json(new ApiResponse(200, 'Interview cancelled', data));
}));

router.get('/notifications', asyncHandler(async (request, response) => {
  const data = await employerService.listNotifications(request.user._id);
  response.status(200).json(new ApiResponse(200, 'Notifications loaded', data));
}));

router.patch('/notifications/:notificationId/read', validateObjectId('notificationId'), asyncHandler(async (request, response) => {
  const data = await employerService.markNotificationRead({ userId: request.user._id, notificationId: request.params.notificationId });
  response.status(200).json(new ApiResponse(200, 'Notification marked read', data));
}));

export default router;
