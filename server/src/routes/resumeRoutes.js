import { body } from 'express-validator';
import { Resume } from '../models/Resume.js';
import { createCrudService } from '../services/crudService.js';
import { createCrudController } from '../controllers/crudController.js';
import { createCrudRouter } from './createCrudRouter.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';

const service = createCrudService({ model: Resume, searchFields: ['originalName', 'summary', 'parsedText'], filterFields: ['candidate', 'isPrimary'], populate: ['candidate'], defaultSort: '-updatedAt' });
const controller = createCrudController({
  service,
  resourceLabel: 'Resume',
  mapCreatePayload: (request) => ({ ...request.body, candidate: request.user._id }),
  mapUpdatePayload: (request) => request.body
});

export default createCrudRouter({
  controller,
  middlewares: {
    list: [requireAuth, allowRoles('admin')],
    getById: [requireAuth, allowRoles('admin')],
    create: [requireAuth, allowRoles('admin'), body('fileUrl').notEmpty().withMessage('File URL is required'), body('originalName').notEmpty().withMessage('Original name is required'), validateRequest],
    update: [requireAuth, allowRoles('admin')],
    remove: [requireAuth, allowRoles('admin')]
  }
});
