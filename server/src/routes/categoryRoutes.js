import { body } from 'express-validator';
import { Category } from '../models/Category.js';
import { createCrudService } from '../services/crudService.js';
import { createCrudController } from '../controllers/crudController.js';
import { createCrudRouter } from './createCrudRouter.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';

const service = createCrudService({ model: Category, searchFields: ['name', 'description'], filterFields: ['isActive'], defaultSort: 'name' });
const controller = createCrudController({ service, resourceLabel: 'Category' });

export default createCrudRouter({
  controller,
  middlewares: {
    create: [requireAuth, allowRoles('admin'), body('name').trim().notEmpty().withMessage('Name is required'), validateRequest],
    update: [requireAuth, allowRoles('admin'), body('name').optional().trim().notEmpty().withMessage('Name is required'), validateRequest],
    remove: [requireAuth, allowRoles('admin')]
  }
});
