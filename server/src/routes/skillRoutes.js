import { body } from 'express-validator';
import { Skill } from '../models/Skill.js';
import { createCrudService } from '../services/crudService.js';
import { createCrudController } from '../controllers/crudController.js';
import { createCrudRouter } from './createCrudRouter.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';

const service = createCrudService({ model: Skill, searchFields: ['name', 'description', 'aliases'], filterFields: ['isActive', 'category'], populate: ['category'], defaultSort: 'name' });
const controller = createCrudController({ service, resourceLabel: 'Skill' });

export default createCrudRouter({
  controller,
  middlewares: {
    create: [requireAuth, allowRoles('admin'), body('name').trim().notEmpty().withMessage('Name is required'), validateRequest],
    update: [requireAuth, allowRoles('admin'), body('name').optional().trim().notEmpty().withMessage('Name is required'), validateRequest],
    remove: [requireAuth, allowRoles('admin')]
  }
});
