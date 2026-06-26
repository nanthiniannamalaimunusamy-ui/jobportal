import { body } from 'express-validator';
import { EmployerProfile } from '../models/EmployerProfile.js';
import { createCrudService } from '../services/crudService.js';
import { createCrudController } from '../controllers/crudController.js';
import { createCrudRouter } from './createCrudRouter.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';

const service = createCrudService({ model: EmployerProfile, searchFields: ['title', 'department', 'bio'], filterFields: ['user', 'company', 'isVerified'], populate: ['user', 'company'], defaultSort: '-updatedAt' });
const controller = createCrudController({
  service,
  resourceLabel: 'Employer profile',
  mapCreatePayload: (request) => ({ ...request.body, user: request.user._id }),
  mapUpdatePayload: (request) => request.body
});

export default createCrudRouter({
  controller,
  middlewares: {
    list: [requireAuth, allowRoles('admin')],
    getById: [requireAuth, allowRoles('admin')],
    create: [requireAuth, allowRoles('employer', 'admin'), body('title').optional().trim(), validateRequest],
    update: [requireAuth, allowRoles('employer', 'admin'), body('title').optional().trim(), validateRequest],
    remove: [requireAuth, allowRoles('admin')]
  }
});
