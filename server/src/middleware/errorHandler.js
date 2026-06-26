import { ApiError } from '../utils/ApiError.js';

export const notFoundHandler = (request, response, next) => {
  next(new ApiError(404, `Route not found: ${request.originalUrl}`));
};

export const errorHandler = (error, request, response, _next) => {
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal Server Error';

  if (error.name === 'ValidationError') {
    return response.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: Object.values(error.errors).map((item) => item.message)
    });
  }

  if (error.name === 'CastError') {
    return response.status(400).json({
      success: false,
      message: 'Invalid resource id'
    });
  }

  return response.status(statusCode).json({
    success: false,
    message,
    errors: error.errors || []
  });
};
