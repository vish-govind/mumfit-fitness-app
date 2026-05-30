/**
 * Unified error handling for routes and services.
 * Provides consistent error responses and logging.
 */

/**
 * Standard HTTP error handler middleware.
 * Catches exceptions and returns structured error responses.
 *
 * @param {Error} err - The error object
 * @param {Express.Request} req - Express request object
 * @param {Express.Response} res - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {void}
 */
function errorHandlerMiddleware(err, req, res, next) {
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  const error = process.env.NODE_ENV === 'development' ? err : {};

  console.error('errorHandlerMiddleware caught:', {
    status,
    message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  res.status(status).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && { details: error }),
  });
}

/**
 * Creates a standardized error response for routes.
 *
 * @param {string} message - Error message
 * @param {number} status - HTTP status code (default: 400)
 * @returns {Object} Error object with message and status
 */
function createError(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  return err;
}

/**
 * Sends a standardized error response.
 *
 * @param {Express.Response} res - Express response object
 * @param {string} message - Error message
 * @param {number} status - HTTP status code (default: 400)
 * @returns {void}
 */
function sendError(res, message, status = 400) {
  res.status(status).json({ error: message });
}

/**
 * Validates that required query/body parameter exists.
 *
 * @param {string} value - Parameter value to check
 * @param {string} paramName - Name of the parameter (for error message)
 * @param {Express.Response} res - Express response object
 * @returns {boolean} True if validation passes, false otherwise (response sent)
 */
function validateRequired(value, paramName, res) {
  if (!value) {
    sendError(res, `${paramName} is required`, 400);
    return false;
  }
  return true;
}

/**
 * Wraps async route handlers with error catching.
 *
 * @param {Function} handler - Async route handler
 * @returns {Function} Wrapped handler that catches errors
 */
function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

module.exports = {
  errorHandlerMiddleware,
  createError,
  sendError,
  validateRequired,
  asyncHandler,
};
