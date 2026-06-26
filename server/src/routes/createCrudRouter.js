import { Router } from 'express';
import { validateObjectId } from '../middleware/validateObjectId.js';

export const createCrudRouter = ({ controller, middlewares = {} }) => {
  const router = Router();
  const {
    list = [],
    getById = [],
    create = [],
    update = [],
    remove = []
  } = middlewares;

  router.get('/', ...list, controller.list);
  router.get('/:id', validateObjectId('id'), ...getById, controller.getById);
  router.post('/', ...create, controller.create);
  router.put('/:id', validateObjectId('id'), ...update, controller.update);
  router.delete('/:id', validateObjectId('id'), ...remove, controller.remove);

  return router;
};
