import { body } from 'express-validator';
import { Notification } from '../models/Notification.js';
import { createCrudService } from '../services/crudService.js';
import { createCrudController } from '../controllers/crudController.js';
import { createCrudRouter } from './createCrudRouter.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';

const service = createCrudService({ model: Notification, searchFields: ['type', 'title', 'message'], filterFields: ['recipient', 'actor', 'type', 'readAt'], populate: ['recipient', 'actor'], defaultSort: '-createdAt' });
const controller = createCrudController({ service, resourceLabel: 'Notification', mapCreatePayload: (request) => request.body, mapUpdatePayload: (request) => request.body });

export default createCrudRouter({
  controller,
  middlewares: {
    list: [requireAuth, allowRoles('admin')],
    getById: [requireAuth, allowRoles('admin')],
    create: [requireAuth, allowRoles('admin'), body('recipient').notEmpty().withMessage('Recipient is required'), body('type').notEmpty().withMessage('Type is required'), body('title').notEmpty().withMessage('Title is required'), validateRequest],
    update: [requireAuth, allowRoles('admin')],
    remove: [requireAuth, allowRoles('admin')]
  }
});
