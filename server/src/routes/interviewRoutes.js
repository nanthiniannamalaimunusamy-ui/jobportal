import { body } from 'express-validator';
import { Interview } from '../models/Interview.js';
import { createCrudService } from '../services/crudService.js';
import { createCrudController } from '../controllers/crudController.js';
import { createCrudRouter } from './createCrudRouter.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';

const service = createCrudService({ model: Interview, searchFields: ['mode', 'status', 'notes', 'location'], filterFields: ['job', 'application', 'candidate', 'employer', 'company', 'status'], populate: ['job', 'application', 'candidate', 'employer', 'company'], defaultSort: 'scheduledAt' });
const controller = createCrudController({ service, resourceLabel: 'Interview', mapCreatePayload: (request) => request.body, mapUpdatePayload: (request) => request.body });

export default createCrudRouter({
  controller,
  middlewares: {
    list: [requireAuth],
    getById: [requireAuth],
    create: [requireAuth, allowRoles('employer', 'admin'), body('job').notEmpty().withMessage('Job is required'), body('application').notEmpty().withMessage('Application is required'), body('scheduledAt').notEmpty().withMessage('Scheduled date is required'), validateRequest],
    update: [requireAuth, allowRoles('employer', 'admin')],
    remove: [requireAuth, allowRoles('employer', 'admin')]
  }
});
