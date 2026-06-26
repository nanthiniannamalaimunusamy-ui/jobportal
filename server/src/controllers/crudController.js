import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createCrudController = ({ service, resourceLabel = 'Resource', mapCreatePayload = (request) => request.body, mapUpdatePayload = (request) => request.body }) => {
  return {
    list: asyncHandler(async (request, response) => {
      const data = await service.list(request.query);
      response.status(200).json(new ApiResponse(200, `${resourceLabel} list loaded`, data));
    }),

    getById: asyncHandler(async (request, response) => {
      const item = await service.getById(request.params.id);
      response.status(200).json(new ApiResponse(200, `${resourceLabel} loaded`, item));
    }),

    create: asyncHandler(async (request, response) => {
      const item = await service.create(await mapCreatePayload(request));
      response.status(201).json(new ApiResponse(201, `${resourceLabel} created`, item));
    }),

    update: asyncHandler(async (request, response) => {
      const item = await service.update(request.params.id, await mapUpdatePayload(request));
      response.status(200).json(new ApiResponse(200, `${resourceLabel} updated`, item));
    }),

    remove: asyncHandler(async (request, response) => {
      await service.remove(request.params.id);
      response.status(200).json(new ApiResponse(200, `${resourceLabel} deleted`));
    })
  };
};
