import { body } from 'express-validator';
import { CandidateProfile } from '../models/CandidateProfile.js';
import { createCrudService } from '../services/crudService.js';
import { createCrudController } from '../controllers/crudController.js';
import { createCrudRouter } from './createCrudRouter.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';

const service = createCrudService({ model: CandidateProfile, searchFields: ['headline', 'summary'], filterFields: ['user', 'isOpenToWork'], populate: ['user', 'skills', 'resume'], defaultSort: '-updatedAt' });
const controller = createCrudController({
  service,
  resourceLabel: 'Candidate profile',
  mapCreatePayload: (request) => ({ ...request.body, user: request.user._id }),
  mapUpdatePayload: (request) => request.body
});

export default createCrudRouter({
  controller,
  middlewares: {
    list: [requireAuth, allowRoles('admin')],
    getById: [requireAuth, allowRoles('admin')],
    create: [requireAuth, allowRoles('candidate', 'admin'), body('headline').optional().trim(), validateRequest],
    update: [requireAuth, allowRoles('candidate', 'admin'), body('headline').optional().trim(), validateRequest],
    remove: [requireAuth, allowRoles('admin')]
  }
});
