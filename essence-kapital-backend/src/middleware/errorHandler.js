function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Server error';

  // Bad MongoDB ObjectId
  if (err.name === 'CastError') {
    message = 'Resource not found';
    statusCode = 404;
  }

  // Duplicate field
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    message = `${field} already exists`;
    statusCode = 400;
  }

  // Mongoose validation
  if (err.name === 'ValidationError') {
    message = Object.values(err.errors)
      .map(function (e) { return e.message; })
      .join(', ');
    statusCode = 400;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    message = 'Invalid token';
    statusCode = 401;
  }

  if (err.name === 'TokenExpiredError') {
    message = 'Token expired — please log in again';
    statusCode = 401;
  }

  // Log 500 errors to console in dev, Sentry in production
  if (statusCode === 500) {
    console.error('❌ SERVER ERROR:', err.message);

    if (process.env.NODE_ENV === 'production' && process.env.SENTRY_DSN) {
      try {
        const Sentry = require('@sentry/node');
        Sentry.captureException(err);
      } catch (e) {}
    }
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}

module.exports = errorHandler;