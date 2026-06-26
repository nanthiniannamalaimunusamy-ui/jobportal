import { validationResult } from 'express-validator';
import { ApiError } from '../utils/ApiError.js';

export const validateRequest = (request, response, next) => {
  const result = validationResult(request);

  if (!result.isEmpty()) {
    return next(new ApiError(400, 'Validation failed', result.array().map((item) => ({ field: item.path, message: item.msg }))));
  }

  next();
};
