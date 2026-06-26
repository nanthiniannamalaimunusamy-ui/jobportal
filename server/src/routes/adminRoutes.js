import { body } from 'express-validator';
import { Admin } from '../models/Admin.js';
import { createCrudService } from '../services/crudService.js';
import { createCrudController } from '../controllers/crudController.js';
import { createCrudRouter } from './createCrudRouter.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';

const service = createCrudService({ model: Admin, searchFields: ['permissions'], filterFields: ['user'], populate: ['user'], defaultSort: '-createdAt' });
const controller = createCrudController({ service, resourceLabel: 'Admin', mapCreatePayload: (request) => ({ ...request.body, user: request.body.user || request.user._id }), mapUpdatePayload: (request) => request.body });

export default createCrudRouter({
  controller,
  middlewares: {
    list: [requireAuth, allowRoles('admin')],
    getById: [requireAuth, allowRoles('admin')],
    create: [requireAuth, allowRoles('admin'), body('permissions').optional().isArray(), validateRequest],
    update: [requireAuth, allowRoles('admin')],
    remove: [requireAuth, allowRoles('admin')]
  }
});
