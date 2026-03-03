/**
 * Standardized API Response Middleware
 * Ensures consistent response format across all routes
 */

// Success response helper
const successResponse = (res, data, message = "Success", statusCode = 200) => {
  const response = {
    success: true,
    message,
    timestamp: new Date().toISOString(),
  };

  // Handle different data structures
  if (data && typeof data === "object") {
    // If data has pagination or is a collection
    if (data.data !== undefined) {
      response.data = data;
    } else {
      response.data = data;
    }
  } else if (data !== undefined) {
    response.data = data;
  }

  return res.status(statusCode).json(response);
};

// Error response helper
const errorResponse = (
  res,
  message = "An error occurred",
  statusCode = 500,
  errors = null,
) => {
  const response = {
    success: false,
    error: message,
    timestamp: new Date().toISOString(),
  };

  if (errors) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};

// Validation error helper
const validationErrorResponse = (res, errors) => {
  return errorResponse(res, "Validation failed", 400, errors);
};

// Not found error
const notFoundResponse = (res, resource = "Resource") => {
  return errorResponse(res, `${resource} not found`, 404);
};

// Middleware to wrap async route handlers
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Pagination helper
const paginatedResponse = (
  res,
  data,
  page,
  limit,
  total,
  message = "Success",
) => {
  const totalPages = Math.ceil(total / limit);

  return successResponse(
    res,
    {
      data,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: parseInt(total),
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    },
    message,
  );
};

module.exports = {
  successResponse,
  errorResponse,
  validationErrorResponse,
  notFoundResponse,
  asyncHandler,
  paginatedResponse,
};
