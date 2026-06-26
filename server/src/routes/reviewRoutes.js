import { body } from 'express-validator';
import { Review } from '../models/Review.js';
import { createCrudService } from '../services/crudService.js';
import { createCrudController } from '../controllers/crudController.js';
import { createCrudRouter } from './createCrudRouter.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';

const service = createCrudService({ model: Review, searchFields: ['title', 'comment', 'status'], filterFields: ['company', 'author', 'status', 'rating'], populate: ['company', 'author'], defaultSort: '-createdAt' });
const controller = createCrudController({ service, resourceLabel: 'Review', mapCreatePayload: (request) => ({ ...request.body, author: request.user._id }), mapUpdatePayload: (request) => request.body });

export default createCrudRouter({
  controller,
  middlewares: {
    list: [],
    getById: [],
    create: [requireAuth, allowRoles('candidate', 'employer', 'admin'), body('company').notEmpty().withMessage('Company is required'), body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'), body('comment').notEmpty().withMessage('Comment is required'), validateRequest],
    update: [requireAuth, allowRoles('admin')],
    remove: [requireAuth, allowRoles('admin')]
  }
});
