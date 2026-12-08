/**
 * Global error-handling middleware (registered last).
 * Maps Mongoose errors to clean HTTP status codes and never exposes stack traces.
 */
function errorHandler(err, req, res, next) {
  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  // MongoDB duplicate key error (e.g. duplicate email or trackingId)
  if (err.code === 11000) {
    const field = err.keyPattern ? Object.keys(err.keyPattern)[0] : 'field';
    const message =
      field === 'email'
        ? 'Email already registered'
        : `Duplicate value for ${field}`;
    return res.status(409).json({
      success: false,
      message,
    });
  }

  // Invalid MongoDB ObjectId
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path || 'ID'} format`,
    });
  }

  // Fallback for unexpected errors
  console.error('[ERROR]', err.message);
  return res.status(err.statusCode || 500).json({
    success: false,
    message: err.statusCode ? err.message : 'Internal server error',
  });
}

module.exports = errorHandler;
