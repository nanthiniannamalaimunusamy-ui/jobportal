import { body } from 'express-validator';
import { Job } from '../models/Job.js';
import { createCrudService } from '../services/crudService.js';
import { createCrudController } from '../controllers/crudController.js';
import { createCrudRouter } from './createCrudRouter.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';

const service = createCrudService({ model: Job, searchFields: ['title', 'description', 'experienceLevel', 'employmentType', 'remoteType'], filterFields: ['status', 'featured', 'company', 'category', 'employmentType', 'remoteType'], populate: ['company', 'employer', 'category', 'skills'], defaultSort: '-createdAt' });
const controller = createCrudController({
  service,
  resourceLabel: 'Job',
  mapCreatePayload: (request) => ({ ...request.body, employer: request.user._id }),
  mapUpdatePayload: (request) => request.body
});

export default createCrudRouter({
  controller,
  middlewares: {
    create: [requireAuth, allowRoles('employer', 'admin'), body('title').trim().notEmpty().withMessage('Job title is required'), body('description').notEmpty().withMessage('Job description is required'), validateRequest],
    update: [requireAuth, allowRoles('employer', 'admin'), body('title').optional().trim().notEmpty().withMessage('Job title is required'), validateRequest],
    remove: [requireAuth, allowRoles('employer', 'admin')]
  }
});
