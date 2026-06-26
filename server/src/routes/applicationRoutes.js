import { body } from 'express-validator';
import { Application } from '../models/Application.js';
import { createCrudService } from '../services/crudService.js';
import { createCrudController } from '../controllers/crudController.js';
import { createCrudRouter } from './createCrudRouter.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';

const service = createCrudService({ model: Application, searchFields: ['coverLetter', 'status', 'employerNotes', 'candidateNotes'], filterFields: ['job', 'candidate', 'employer', 'company', 'status'], populate: ['job', 'candidate', 'employer', 'company', 'resume'], defaultSort: '-updatedAt' });
const controller = createCrudController({
  service,
  resourceLabel: 'Application',
  mapCreatePayload: (request) => ({ ...request.body, candidate: request.user._id }),
  mapUpdatePayload: (request) => request.body
});

export default createCrudRouter({
  controller,
  middlewares: {
    list: [requireAuth, allowRoles('admin')],
    getById: [requireAuth, allowRoles('admin')],
    create: [requireAuth, allowRoles('admin'), body('job').notEmpty().withMessage('Job is required'), validateRequest],
    update: [requireAuth, allowRoles('admin'), body('status').optional().isIn(['applied', 'under_review', 'shortlisted', 'interview', 'offered', 'accepted', 'rejected', 'withdrawn']), validateRequest],
    remove: [requireAuth, allowRoles('admin')]
  }
});
