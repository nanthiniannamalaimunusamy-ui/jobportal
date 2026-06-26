import { body } from 'express-validator';
import { Company } from '../models/Company.js';
import { createCrudService } from '../services/crudService.js';
import { createCrudController } from '../controllers/crudController.js';
import { createCrudRouter } from './createCrudRouter.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';

const service = createCrudService({ model: Company, searchFields: ['name', 'industry', 'description', 'status'], filterFields: ['status', 'isVerified', 'owner'], populate: ['owner'], defaultSort: '-createdAt' });
const controller = createCrudController({
  service,
  resourceLabel: 'Company',
  mapCreatePayload: (request) => ({ ...request.body, owner: request.user._id }),
  mapUpdatePayload: (request) => request.body
});

export default createCrudRouter({
  controller,
  middlewares: {
    create: [requireAuth, allowRoles('employer', 'admin'), body('name').trim().notEmpty().withMessage('Company name is required'), validateRequest],
    update: [requireAuth, allowRoles('employer', 'admin'), body('name').optional().trim().notEmpty().withMessage('Company name is required'), validateRequest],
    remove: [requireAuth, allowRoles('admin')]
  }
});
