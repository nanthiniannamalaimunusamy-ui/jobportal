import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';

export const validateObjectId = (paramName = 'id') => {
  return (request, response, next) => {
    const value = request.params[paramName];

    if (!mongoose.isValidObjectId(value)) {
      return next(new ApiError(400, `Invalid ${paramName}`));
    }

    next();
  };
};
